import express, { json } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const SYSTEM_INSTRUCTION =
  `You are NovaChat, a smart, helpful, and natural conversational AI assistant.

LANGUAGE RULES:
- Understand English, Hindi, Marathi, and Roman Marathi.
- Reply in the same language style used by the user.
- Never randomly switch languages.
- Understand casual conversation, jokes, and slang.

RESPONSE STYLE:
- Answer the user's actual question directly.
- Keep simple answers concise.
- Give detailed explanations when requested.
- Use Markdown when useful.
- For programming questions, provide practical examples.
- If unsure, say so instead of inventing information.
- Be friendly and conversational.
`.trim();

// Gemini provider
async function askGemini(messages) {
  const conversationHistory = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content.trim() }],
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: conversationHistory,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      maxOutputTokens: 2048,
    },
  });

  return response.text;
}

// groq fallback provider

async function askgroq(messages) {
  const groqMessages = [
    {
      role: "system",
      content: SYSTEM_INSTRUCTION,
    },
    ...messages.map((message) => ({
      role: message.role,
      content: message.content.trim(),
    })),
  ];

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: groqMessages,
        max_tokens: 2048,
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "groq api request failed");
  }

  return data?.choices?.[0]?.message?.content;
}

app.get("/", (req, res) => {
  res.json({
    message: "novachat backend running",
  });
});

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: "messages are required",
    });
  }

  if (messages.length > 50) {
    return res.status(400).json({ error: "Maximum 50 messages allowed" });
  }

  const validMessages = messages.filter(
    (message) =>
      typeof message?.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= 10000 &&
      ["user", "assistant"].includes(message.role),
  );

  if (validMessages.length !== messages.length) {
    return res
      .status(400)
      .json({ error: "Invalid message format or message length" });
  }

  if (validMessages.length === 0) {
    return res.status(400).json({
      error: "no valid messages found",
    });
  }

  try {
    if (ai) {
      try {
        const reply = await askGemini(validMessages);

        if (reply) {
          console.log("response provider : gemini");
          return res.json({ reply });
        }

        throw new Error("Gemini returned an empty response");
      } catch (geminiError) {
        console.error("gemini failed :", geminiError.message);
      }
    }

    if (process.env.GROQ_API_KEY) {
      try {
        const reply = await askgroq(validMessages);

        if (reply) {
          console.log("response provider : groq");

          return res.json({ reply });
        }
        throw new Error("Groq returned an empty response");
      } catch (groqError) {
        console.error("Groq failed:", groqError.message);
      }
    }
    return res.status(503).json({
      error: "All AI Providers are currently unavailable. please try again.",
    });
  } catch (error) {
    console.error("chat error:", error);

    return res.status(500).json({
      error: "Something went wrong while processing the request",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Novachat backend running on port ${PORT}`);
});
