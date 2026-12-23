
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from
    "@modelcontextprotocol/sdk/client/streamableHttp.js";

const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
const projectRef = process.env.SUPABASE_PROJECT_REF;

if (!accessToken || !projectRef) {
    throw new Error("Supabase MCP environment variables are missing");
}

const mcpUrl = new URL("https://mcp.supabase.com/mcp");

mcpUrl.searchParams.set("project_ref", projectRef);
mcpUrl.searchParams.set("read_only", "true");
mcpUrl.searchParams.set("features", "database");

const client = new Client({
    name: "my-backend",
    version: "1.0.0"
});

const transport = new StreamableHTTPClientTransport(mcpUrl, {
    requestInit: {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    }
});

let connected = false;

export async function connectSupabaseMcp() {
    if (connected) return;

    await client.connect(transport);
    connected = true;

    console.log("Connected to Supabase MCP");

    const result = await client.listTools();

    console.log(
        "Available Supabase MCP tools:",
        result.tools.map((tool) => tool.name)
    );

    return result.tools;
}

export async function getSupabaseMcpTools() {
    if (!connected) {
        throw new Error("Supabase MCP is not connected");
    }

    const result = await client.listTools();
    return result.tools;
}

export async function callSupabaseMcpTool(
    name: string,
    args: Record<string, unknown> = {}
) {
    if (!connected) {
        throw new Error("Supabase MCP is not connected");
    }

    return client.callTool({
        name,
        arguments: args
    });
}
