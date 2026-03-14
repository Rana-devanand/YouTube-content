import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import axios from "axios";
import { getChatReply, summarizeHeadlines } from "./ai.services";

const app = express();
const PORT: number = parseInt(process.env.PORT || "5000", 10);

app.use(cors());
app.use(express.json());

// ── Types 

interface ChatRequestBody {
  message: string;
}

interface ChatSuccessResponse {
  reply: string;
}

interface ErrorResponse {
  error: string;
}

// ── Routes 

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "AI Backend is running 🚀" });
});

// Chat endpoint
app.post(
  "/api/chat",
  async (
    req: Request<{}, ChatSuccessResponse | ErrorResponse, ChatRequestBody>,
    res: Response<ChatSuccessResponse | ErrorResponse>,
  ) => {
    const { message } = req.body;

    if (!message || message.trim() === "") {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    try {
      const reply = await getChatReply(message);
      res.json({ reply });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Unknown error";
      console.error("Groq API Error:", errMsg);
      res
        .status(500)
        .json({ error: "Failed to get AI response. Check your API key." });
    }
  },
);


// Run Agent endpoint
app.get("/run-agent", async (_req: Request, res: Response) => {
  try {
    const news = await axios.get(
      "https://hacker-news.firebaseio.com/v0/topstories.json"
    );

    const ids = news.data.slice(0, 5);

    const stories = await Promise.all(
      ids.map((id: number) =>
        axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
      )
    );

    const titles = stories.map((s) => s.data.title);
    const summary = await summarizeHeadlines(titles);

    res.json({
      agent: "completed",
      results: titles,
      summary: summary,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    console.error("Agent Run Error:", errMsg);
    res.status(500).json({ error: "Failed to run agent logic" });
  }
});

// ── Start Server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
