
import { useState, useEffect } from "react";

const useConversation = () => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  // Load chats from localStorage
  useEffect(() => {
    const savedChats = localStorage.getItem("novachat-chats");
    const savedActiveChatId = localStorage.getItem("novachat-active-chat");

    if (savedChats) {
      try {
        const parsedChats = JSON.parse(savedChats);
        if (Array.isArray(parsedChats)) setChats(parsedChats);
      } catch (error) {
        console.error("Failed to load chats:", error);
      }
    }

    if (savedActiveChatId) setActiveChatId(savedActiveChatId);

    setIsHydrated(true);
  }, []);

  // Save chats
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem("novachat-chats", JSON.stringify(chats));
  }, [chats, isHydrated]);

  // Save active chat
  useEffect(() => {
    if (!isHydrated) return;

    if (activeChatId) {
      localStorage.setItem("novachat-active-chat", activeChatId);
    } else {
      localStorage.removeItem("novachat-active-chat");
    }
  }, [activeChatId, isHydrated]);

  // Create chat
  const createChat = () => {
    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      isPinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);

    return newChat;
  };

  // Delete all chats
  const deleteAllChats = () => {
    setChats([]);
    setActiveChatId(null);
  };

  // Delete single chat
  const deleteSingleChat = (chatId) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));

    if (activeChatId === chatId) setActiveChatId(null);
  };

  // Select chat
  const selectChat = (chatId) => {
    if (chatId) setActiveChatId(chatId);
  };

  // Rename chat
  const renameChat = (chatId, newTitle) => {
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, title: trimmedTitle, updatedAt: Date.now() }
          : chat
      )
    );
  };

  // Pin / Unpin chat
  const togglePinChat = (chatId) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, isPinned: !chat.isPinned }
          : chat
      )
    );
  };

  return {
    chats,
    setChats,
    activeChatId,
    activeChat,
    createChat,
    deleteAllChats,
    deleteSingleChat,
    togglePinChat,
    selectChat,
    renameChat,
  };
};

export default useConversation;
