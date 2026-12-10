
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

// Send one text chunk to frontend
function sendToken(res, token) {
  if (!res.destroyed && !res.writableEnded && token) {
    res.write(`data: ${JSON.stringify({ token })}\n\n`);
  }
}

// Gemini streaming provider
async function streamGemini(messages, onToken) {
  const conversationHistory = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content.trim() }],
  }));

  const response = await ai.models.generateContentStream({
    model: "gemini-3.6-flash",
    contents: conversationHistory,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      maxOutputTokens: 2048,
    },
  });

  let hasOutput = false;

  for await (const chunk of response) {
    const token = chunk.text;

    if (token) {
      hasOutput = true;
      onToken(token);
    }
  }

  if (!hasOutput) {
    throw new Error("Gemini returned an empty response");
  }
}

// Groq streaming fallback provider
async function streamGroq(messages, onToken) {
  const groqMessages = [
    { role: "system", content: SYSTEM_INSTRUCTION },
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
        stream: true,
      }),
    },
  );

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error?.message || "Groq API request failed");
  }

  if (!response.body) {
    throw new Error("Groq streaming response is unavailable");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let hasOutput = false;

  const processLine = (line) => {
    const trimmedLine = line.trim();

    if (!trimmedLine.startsWith("data:")) return;

    const data = trimmedLine.slice(5).trim();

    if (!data || data === "[DONE]") return;

    const parsed = JSON.parse(data);
    const token = parsed?.choices?.[0]?.delta?.content;

    if (typeof token === "string" && token) {
      hasOutput = true;
      onToken(token);
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        processLine(line);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processLine(buffer);
    }
  } finally {
    reader.releaseLock();
  }

  if (!hasOutput) {
    throw new Error("Groq returned an empty response");
  }
}

app.get("/", (req, res) => {
  res.json({
    message: "novachat backend running",
  });
});

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages are required" });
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
    return res.status(400).json({
      error: "Invalid message format or message length",
    });
  }

  if (validMessages.length === 0) {
    return res.status(400).json({
      error: "no valid messages found",
    });
  }

  // SSE response headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let hasOutput = false;

  const onToken = (token) => {
    hasOutput = true;
    sendToken(res, token);
  };

  try {
    if (ai) {
      try {
        await streamGemini(validMessages, onToken);
        console.log("response provider : gemini");
      } catch (geminiError) {
        console.error("gemini failed:", geminiError.message);

        if (hasOutput) throw geminiError;
      }
    }

    if (!hasOutput && process.env.GROQ_API_KEY) {
      await streamGroq(validMessages, onToken);
      console.log("response provider : groq");
    }

    if (!hasOutput) {
      throw new Error("All AI providers are currently unavailable");
    }

    if (!res.destroyed && !res.writableEnded) {
      res.write("data: [DONE]\n\n");
      res.end();
    }
  } catch (error) {
    console.error("chat streaming error:", error.message);

    if (!res.destroyed && !res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          error: "AI service failed. Please try again.",
        })}\n\n`,
      );
      res.end();
    }
  }
});

app.listen(PORT, () => {
  console.log(`Novachat backend running on port ${PORT}`);
});
