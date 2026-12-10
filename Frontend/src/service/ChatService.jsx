
const API_URL = import.meta.env.VITE_API_URL;

export async function sendChatMessage(messages, onChunk) {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream, application/json",
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error || "Something went wrong. Please try again.");
  }

  const contentType = response.headers.get("content-type") || "";

  // Existing JSON response support
  if (contentType.includes("application/json")) {
    const data = await response.json();
    if (data?.reply) onChunk?.(data.reply);
    return data;
  }

  // Streaming SSE response support
  if (!response.body) {
    throw new Error("Streaming response is not supported.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullReply = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;

        const data = line.slice(6).trim();
        if (!data || data === "[DONE]") continue;

        const parsed = JSON.parse(data);

        if (parsed.error) throw new Error(parsed.error);

        if (parsed.token) {
          fullReply += parsed.token;
          onChunk?.(parsed.token);
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return { reply: fullReply };
}
