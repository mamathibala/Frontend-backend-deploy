
import {
    getSupabaseMcpTools,
    callSupabaseMcpTool
} from "./supabase-mcp-service.js";

const OLLAMA_URL = "http://localhost:11434";
const MODEL_NAME = "llama3.2:3b";

type ChatMessage = {
    role: string;
    content: string;
    tool_calls?: Array<{
        function: {
            name: string;
            arguments: Record<string, unknown>;
        };
    }>;
};

async function callOllama(
    messages: ChatMessage[],
    tools: Record<string, unknown>[]
) {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: MODEL_NAME,
            messages,
            tools,
            stream: false
        })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ollama API error: ${error}`);
    }

    return response.json() as Promise<{
        message: ChatMessage;
    }>;
}

export async function askOllama(question: string) {

    // 1. Discover tools from Supabase MCP
    const mcpTools = await getSupabaseMcpTools();

    // 2. Convert MCP tools into Ollama tool definitions
    const ollamaTools = mcpTools.map((tool) => ({
        type: "function",
        function: {
            name: tool.name,
            description: tool.description || "",
            parameters: tool.inputSchema
        }
    }));

    // 3. Start conversation
    const messages: ChatMessage[] = [
        {
            role: "system",
            content: `
You are an AI database assistant connected to Supabase through MCP.

Understand the user's natural language question.

Use the available MCP tools whenever database information is required.
Choose the appropriate tool and provide its arguments automatically.

Do not ask the user to write SQL.
Do not invent database records or query results.
Only answer using actual tool results when database information is requested.
If a tool fails, explain the error honestly.
`
        },
        {
            role: "user",
            content: question
        }
    ];

    // 4. Let Ollama select and execute tools automatically
    const MAX_ITERATIONS = 5;

    for (let i = 0; i < MAX_ITERATIONS; i++) {

        const result = await callOllama(messages, ollamaTools);

        const assistantMessage = result.message;

        // 5. If Ollama has no tool calls, return its answer
        if (!assistantMessage.tool_calls?.length) {
            return assistantMessage.content;
        }

        // Preserve the assistant's tool-call message
        messages.push(assistantMessage);

        // 6. Execute the requested MCP tools
        for (const toolCall of assistantMessage.tool_calls) {

            const toolName = toolCall.function.name;
            const toolArguments = toolCall.function.arguments || {};

            // Check that the requested tool actually exists
            const registeredTool = mcpTools.find(
                (tool) => tool.name === toolName
            );

            if (!registeredTool) {
                throw new Error(`Unknown MCP tool requested: ${toolName}`);
            }

            console.log("Calling Supabase MCP tool:", toolName);

            const toolResult = await callSupabaseMcpTool(
                toolName,
                toolArguments
            );

            // 7. Send the database result back to Ollama
            messages.push({
                role: "tool",
                content: JSON.stringify(toolResult)
            });
        }
    }

    throw new Error("Maximum MCP tool-calling iterations reached");
}
