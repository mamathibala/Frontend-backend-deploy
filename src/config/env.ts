
import dotenv from "dotenv";

dotenv.config();

export const env = {
    port: Number(process.env.PORT) || 3000,
    supabaseAccessToken: process.env.SUPABASE_ACCESS_TOKEN || "",
    supabaseProjectRef: process.env.SUPABASE_PROJECT_REF || ""
};

if (!env.supabaseAccessToken || !env.supabaseProjectRef) {
    throw new Error("Supabase MCP environment variables are missing");
}
