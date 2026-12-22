import cors from "cors";
import express from "express";
import { supabase } from "./supabase.js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({ origin: frontendUrl }));
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/messages", async (_request, response) => {
  const { data, error } = await supabase
    .from("messages")
    .select("id, text, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load messages:", error.message);
    return response.status(500).json({ error: "Unable to load messages" });
  }

  response.json(data);
});

app.post("/api/messages", async (request, response) => {
  const text = typeof request.body.text === "string"
    ? request.body.text.trim()
    : "";

  if (!text || text.length > 500) {
    return response.status(400).json({
      error: "Message must contain 1 to 500 characters",
    });
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ text })
    .select("id, text, created_at")
    .single();

  if (error) {
    console.error("Failed to save message:", error.message);
    return response.status(500).json({ error: "Unable to save message" });
  }

  response.status(201).json(data);
});

app.use((_request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
