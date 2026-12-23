
import { Client } from "@modelcontextprotocol/sdk/client/index.js";

import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Create an MCP client
const client = new Client({
    name: "ai-database-assistant",
    version: "1.0.0"
});

// Connect to our existing MCP server
const transport = new StdioClientTransport({
    command: "npx",
    args: ["tsx", "src/mcp/server.ts"]
});

export async function connectMcpClient() {
    await client.connect(transport);

    console.log("MCP client connected successfully");

    // Discover available tools
    const tools = await client.listTools();

    console.log("Available MCP tools:", tools.tools);

    return tools.tools;
}

// Function to call an MCP tool
export async function callMcpTool(
    toolName: string,
    args: Record<string, unknown> = {}
) {
    const result = await client.callTool({
        name: toolName,
        arguments: args
    });

    return result;
}
