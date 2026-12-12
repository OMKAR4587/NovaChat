// writing effect
// import { useState, useEffect } from "react";
// import { sendChatMessage } from "../service/ChatService";

// function useChat({ activeChat, setChats, onCreateChat }) {
//   const [input, setInput] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [lastFailedRequest, setLastFailedRequest] = useState(null);

//   useEffect(() => {
//     setError(null);
//     setLastFailedRequest(null);
//   }, [activeChat?.id]);

//   const updateChatMessages = (chatId, messages) => {
//     setChats((prevChats) =>
//       prevChats.map((chat) =>
//         chat.id === chatId
//           ? { ...chat, messages, updatedAt: Date.now() }
//           : chat,
//       ),
//     );
//   };

//   const createChatTitle = (chatId, message) => {
//     const title = message.length > 32 ? `${message.slice(0, 32)}...` : message;

//     setChats((prevChats) =>
//       prevChats.map((chat) =>
//         chat.id === chatId ? { ...chat, title } : chat,
//       ),
//     );
//   };

//   const requestAIResponse = async (chatId, messages) => {
//     const aiMessage = {
//       id: crypto.randomUUID(),
//       role: "assistant",
//       content: "",
//     };

//     const initialMessages = [...messages, aiMessage];
//     updateChatMessages(chatId, initialMessages);

//     let pendingText = "";

//     const revealTimer = setInterval(() => {
//       if (!pendingText.length) return;

//       const nextChunk = pendingText.slice(0, 3);
//       pendingText = pendingText.slice(3);

//       setChats((prevChats) =>
//         prevChats.map((chat) =>
//           chat.id === chatId
//             ? {
//                 ...chat,
//                 messages: chat.messages.map((message) =>
//                   message.id === aiMessage.id
//                     ? { ...message, content: message.content + nextChunk }
//                     : message,
//                 ),
//                 updatedAt: Date.now(),
//               }
//             : chat,
//         ),
//       );
//     }, 20);

//     try {
//       const data = await sendChatMessage(messages, (chunk) => {
//         pendingText += chunk;
//       });

//       if (!data?.reply) {
//         throw new Error("AI returned an empty response.");
//       }

//       while (pendingText.length > 0) {
//         await new Promise((resolve) => setTimeout(resolve, 20));
//       }

//       return data.reply;
//     } catch (error) {
//       updateChatMessages(chatId, messages);
//       throw error;
//     } finally {
//       clearInterval(revealTimer);
//     }
//   };

//   const sendMessage = async () => {
//     const trimmedMessage = input.trim();

//     if (!trimmedMessage || isLoading) return;

//     setError(null);

//     let currentChat = activeChat;

//     if (!currentChat) {
//       currentChat = onCreateChat();
//       if (!currentChat) return;
//     }

//     const userMessage = {
//       id: crypto.randomUUID(),
//       role: "user",
//       content: trimmedMessage,
//     };

//     const updatedMessages = [...(currentChat.messages || []), userMessage];

//     setInput("");
//     updateChatMessages(currentChat.id, updatedMessages);
//     setIsLoading(true);

//     try {
//       await requestAIResponse(currentChat.id, updatedMessages);
//       setLastFailedRequest(null);

//       if (!currentChat.messages || currentChat.messages.length === 0) {
//         createChatTitle(currentChat.id, trimmedMessage);
//       }
//     } catch (error) {
//       console.error("Chat error:", error);

//       setLastFailedRequest({
//         chatId: currentChat.id,
//         messages: updatedMessages,
//       });

//       setError(
//         "The AI service is temporarily busy. Please try again in a moment.",
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const retryMessage = async () => {
//     if (!lastFailedRequest || isLoading) return;

//     if (!activeChat || activeChat.id !== lastFailedRequest.chatId) return;

//     setError(null);
//     setIsLoading(true);

//     try {
//       await requestAIResponse(
//         lastFailedRequest.chatId,
//         lastFailedRequest.messages,
//       );

//       setLastFailedRequest(null);

//       if (lastFailedRequest.messages.length === 1) {
//         createChatTitle(
//           lastFailedRequest.chatId,
//           lastFailedRequest.messages[0].content,
//         );
//       }
//     } catch (error) {
//       console.error("Chat retry error:", error);

//       setError(
//         "The AI service is temporarily busy. Please try again in a moment.",
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return {
//     input,
//     setInput,
//     isLoading,
//     error,
//     sendMessage,
//     retryMessage,
//   };
// }

// export default useChat;

// normal effect
import { useState, useEffect } from "react";
import { sendChatMessage } from "../service/ChatService";

function useChat({ activeChat, setChats, onCreateChat }) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFailedRequest, setLastFailedRequest] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);

  useEffect(() => {
    setError(null);
    setLastFailedRequest(null);
  }, [activeChat?.id]);

  const updateChatMessages = (chatId, messages) => {
    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages, updatedAt: Date.now() }
          : chat,
      ),
    );
  };

  const createChatTitle = (chatId, message) => {
    const title = message.length > 32 ? `${message.slice(0, 32)}...` : message;

    setChats((prevChats) =>
      prevChats.map((chat) => (chat.id === chatId ? { ...chat, title } : chat)),
    );
  };

  const requestAIResponse = async (chatId, messages) => {
    const aiMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };

    const initialMessages = [...messages, aiMessage];
    updateChatMessages(chatId, initialMessages);

    try {
      const data = await sendChatMessage(messages, (chunk) => {
        setChats((prevChats) =>
          prevChats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map((message) =>
                    message.id === aiMessage.id
                      ? { ...message, content: message.content + chunk }
                      : message,
                  ),
                  updatedAt: Date.now(),
                }
              : chat,
          ),
        );
      });

      if (!data?.reply) {
        throw new Error("AI returned an empty response.");
      }

      return data.reply;
    } catch (error) {
      updateChatMessages(chatId, messages);
      throw error;
    }
  };

  const handleEditMessage = (message) => {
    if (!message || typeof message.content !== "string") return;
    setEditingMessage({ id: message.id });
    setInput(message.content);
    setError(null);
  };

  const sendMessage = async () => {
    const trimmedMessage = input.trim();

    if (!trimmedMessage || isLoading) return;

    setError(null);

    let currentChat = activeChat;

    if (!currentChat) {
      currentChat = onCreateChat();
      if (!currentChat) return;
    }
    if (editingMessage) {
      const editIndex = currentChat.messages.findIndex(
        (message) => message.id === editingMessage.id,
      );
      if (editIndex === -1) {
        setEditingMessage(null);
        setInput("");
        return;
      }

      const updatedMessages = [
        ...currentChat.messages.slice(0, editIndex),
        { ...currentChat.messages[editIndex], content: trimmedMessage },
      ];

      setInput("");
      setEditingMessage(null);
      updateChatMessages(currentChat.id, updatedMessages);
      setIsLoading(true);

      try {
        await requestAIResponse(currentChat.id, updatedMessages);
        setLastFailedRequest(null);
      } catch (error) {
        console.error("Edit message error:", error);
        setLastFailedRequest({
          chatId: currentChat.id,
          messages: updatedMessages,
        });
        setError(
          "The AI service is temporarily busy. Please try again in a moment.",
        );
      } finally {
        setIsLoading(false);
      }
      return;
    }
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedMessage,
    };

    const updatedMessages = [...(currentChat.messages || []), userMessage];

    setInput("");
    updateChatMessages(currentChat.id, updatedMessages);
    setIsLoading(true);

    try {
      await requestAIResponse(currentChat.id, updatedMessages);
      setLastFailedRequest(null);

      if (!currentChat.messages || currentChat.messages.length === 0) {
        createChatTitle(currentChat.id, trimmedMessage);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setLastFailedRequest({
        chatId: currentChat.id,
        messages: updatedMessages,
      });
      setError(
        "The AI service is temporarily busy. Please try again in a moment.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const retryMessage = async () => {
    if (!lastFailedRequest || isLoading) return;

    if (!activeChat || activeChat.id !== lastFailedRequest.chatId) return;

    setError(null);
    setIsLoading(true);

    try {
      await requestAIResponse(
        lastFailedRequest.chatId,
        lastFailedRequest.messages,
      );

      setLastFailedRequest(null);

      if (lastFailedRequest.messages.length === 1) {
        createChatTitle(
          lastFailedRequest.chatId,
          lastFailedRequest.messages[0].content,
        );
      }
    } catch (error) {
      console.error("Chat retry error:", error);

      setError(
        "The AI service is temporarily busy. Please try again in a moment.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateResponse = async () => {
    if (!activeChat || isLoading) return;

    const messages = activeChat.messages || [];
    const lastAssistantIndex = messages.findLastIndex(
      (message) => message.role === "assistant",
    );

    if (lastAssistantIndex === -1) return;

    const previousMessages = messages.slice(0, lastAssistantIndex);

    if (!previousMessages.length) return;

    setError(null);
    setIsLoading(true);

    try {
      await requestAIResponse(activeChat.id, previousMessages);
    } catch (error) {
      console.error("regenerate error", error);
      setError("Unable to regenerate response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    input,
    setInput,
    isLoading,
    error,
    sendMessage,
    retryMessage,
    regenerateResponse,
    handleEditMessage,
    editingMessage,
  };
}

export default useChat;
