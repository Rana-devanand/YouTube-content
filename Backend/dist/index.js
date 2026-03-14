"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const axios_1 = __importDefault(require("axios"));
const ai_services_1 = require("./ai.services");
const app = (0, express_1.default)();
const PORT = parseInt(process.env.PORT || "5000", 10);
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// ── Routes 
app.get("/", (_req, res) => {
    res.json({ status: "ok", message: "AI Backend is running 🚀" });
});
// Chat endpoint
app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    if (!message || message.trim() === "") {
        res.status(400).json({ error: "Message is required" });
        return;
    }
    try {
        const reply = await (0, ai_services_1.getChatReply)(message);
        res.json({ reply });
    }
    catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        console.error("Groq API Error:", errMsg);
        res
            .status(500)
            .json({ error: "Failed to get AI response. Check your API key." });
    }
});
// Run Agent endpoint
app.get("/run-agent", async (_req, res) => {
    try {
        const news = await axios_1.default.get("https://hacker-news.firebaseio.com/v0/topstories.json");
        const ids = news.data.slice(0, 5);
        const stories = await Promise.all(ids.map((id) => axios_1.default.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)));
        const titles = stories.map((s) => s.data.title);
        const summary = await (0, ai_services_1.summarizeHeadlines)(titles);
        res.json({
            agent: "completed",
            results: titles,
            summary: summary,
        });
    }
    catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        console.error("Agent Run Error:", errMsg);
        res.status(500).json({ error: "Failed to run agent logic" });
    }
});
// ── Start Server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
