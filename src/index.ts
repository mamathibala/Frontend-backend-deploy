
import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import { connectSupabaseMcp } from "./services/supabase-mcp-service.js";
import { askOllama } from "./services/ollama.service.js";
import {
    callSupabaseMcpTool
} from "./services/supabase-mcp-service.js";

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "success",
        message: "AI Database Assistant API is running"
    });
});

// Ask AI
app.post("/api/ask", async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || typeof question !== "string") {
            res.status(400).json({
                status: "error",
                message: "Question is required"
            });
            return;
        }

        const answer = await askOllama(question);

        res.status(200).json({
            status: "success",
            answer
        });
    } catch (error) {
        console.error("AI request failed:", error);

        res.status(500).json({
            status: "error",
            message: "Failed to get AI response"
        });
    }
});

// Start application
async function startServer() {
    await connectSupabaseMcp();

    app.listen(env.port, () => {
        console.log(`Server running on port ${env.port}`);
    });
}

startServer().catch((error) => {
    console.error("Application startup failed:", error);
    process.exit(1);
});
