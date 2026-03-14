import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

/**
 * Sends a user message to Groq and returns the AI reply.
 * @throws Error if the Groq API call fails
 */
export async function getChatReply(userMessage: string): Promise<string> {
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
export async function summarizeHeadlines(titles: string[]): Promise<string> {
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
