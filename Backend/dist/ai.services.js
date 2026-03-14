"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChatReply = getChatReply;
exports.summarizeHeadlines = summarizeHeadlines;
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const groq = new groq_sdk_1.default({ apiKey: process.env.GROQ_API_KEY });
/**
 * Sends a user message to Groq and returns the AI reply.
 * @throws Error if the Groq API call fails
 */
async function getChatReply(userMessage) {
    const chatCompletion = await groq.chat.completions.create({
        messages: [
            {
                role: "user",
                content: userMessage,
            },
        ],
        model: "llama-3.3-70b-versatile",
    });
    return chatCompletion.choices[0]?.message?.content ?? "No response";
}
/**
 * Summarizes news headlines into a concise AI insight.
 */
async function summarizeHeadlines(titles) {
    const prompt = `You are an AI News Agent. Here are the top 5 stories from Hacker News:
  ${titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}
  
  Provide a very brief 2-sentence summary/insight about these topics.
  Format: Start with "AI Insight: "`;
    const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: "llama-3.3-70b-versatile",
    });
    return chatCompletion.choices[0]?.message?.content ?? "No summary available.";
}
