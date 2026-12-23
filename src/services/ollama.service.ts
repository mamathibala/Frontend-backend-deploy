
import OpenAI from "openai";

import {
    getSupabaseMcpTools,
    callSupabaseMcpTool
} from "./supabase-mcp-service.js";

const openai = new OpenAI({
    apiKey: process.env.AI_API_KEY
});

const MODEL_NAME = process.env.AI_MODEL || "gpt-4.1-mini";

export async function askOllama(question: string) {
    // 1. Discover available Supabase MCP tools
    const mcpTools = await getSupabaseMcpTools();

    // 2. Convert MCP tools into OpenAI function definitions
    const openaiTools = mcpTools.map((tool) => ({
        type: "function" as const,
        function: {
            name: tool.name,
            description: tool.description || "",
            parameters: tool.inputSchema as Record<string, unknown>
        }
    }));

    // 3. Start the conversation
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        {
            role: "system",
            content: `
You are an AI database assistant connected to Supabase through MCP.

Understand the user's natural language questions.

When database information is requested:
- You MUST use the available Supabase MCP tools.
- Automatically select the appropriate tool.
- Automatically provide the required arguments.
- Never ask the user to write SQL.
- Never invent database records or results.
- Use actual MCP tool results to answer.
- If a tool fails, explain the error honestly.
- Never present an unexecuted SQL query as a database result.

For general questions that do not require database access,
answer normally.
`
        },
        {
            role: "user",
            content: question
        }
    ];

    // 4. Allow multiple tool calls if necessary
    const MAX_ITERATIONS = 5;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
        const response = await openai.chat.completions.create({
            model: MODEL_NAME,
            messages,
            tools: openaiTools,
            tool_choice: "auto"
        });

        const assistantMessage = response.choices[0]?.message;

        if (!assistantMessage) {
            throw new Error("OpenAI returned an empty response");
        }

        // 5. Return the final AI answer if no more tools are required
        if (!assistantMessage.tool_calls?.length) {
            return assistantMessage.content || "No answer was generated.";
        }

        // Preserve the assistant message containing tool calls
        messages.push(assistantMessage);

        // 6. Execute each requested Supabase MCP tool
        for (const toolCall of assistantMessage.tool_calls) {
            if (toolCall.type !== "function") {
                continue;
            }

            const toolName = toolCall.function.name;

            const registeredTool = mcpTools.find(
                (tool) => tool.name === toolName
            );

            if (!registeredTool) {
                throw new Error(`Unknown MCP tool requested: ${toolName}`);
            }

            let toolArguments: Record<string, unknown>;

            try {
                toolArguments = JSON.parse(
                    toolCall.function.arguments || "{}"
                );
            } catch {
                throw new Error(
                    `Invalid arguments generated for MCP tool: ${toolName}`
                );
            }

            console.log("Calling Supabase MCP tool:", toolName);
            console.log("Tool arguments:", toolArguments);

            // Execute the actual database operation
            const toolResult = await callSupabaseMcpTool(
                toolName,
                toolArguments
            );

            console.log(
                "Supabase MCP result:",
                JSON.stringify(toolResult, null, 2)
            );

            // 7. Send actual tool results back to OpenAI
            messages.push({
                role: "tool",
                tool_call_id: toolCall.id,
                content: JSON.stringify(toolResult)
            });
        }
    }

    throw new Error("Maximum MCP tool-calling iterations reached");
}
