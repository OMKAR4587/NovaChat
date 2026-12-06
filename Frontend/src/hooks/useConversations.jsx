import { useState, useEffect } from "react";

const useConversation = () => {
  const [isHydrated, setIsHydrated] = useState(true);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  // Load chat from local storage

  useEffect(() => {
    const savedChats = localStorage.getItem("novachat-chats");
    const savedActiveChatId = localStorage.getItem("novachat-active-chat");

    if (savedChats) {
      try {
        setChats(JSON.parse(savedChats));
      } catch (error) {
        console.error("Failed to load chats:", error);
      }
    }

    if (savedActiveChatId) {
      setActiveChatId(savedActiveChatId);
    }

    setIsHydrated(true);
  }, []);

  // Save Chats
  useEffect(() => {
    if (!isHydrated) {
      localStorage.setItem("novachat-chats", JSON.stringify(chats));
    }
  }, [chats, isHydrated]);

  // Save Active Chats
  useEffect(() => {
    if (!isHydrated) return;

    if (activeChatId) {
      localStorage.setItem("novachat-active-chat", activeChatId);
    } else {
      localStorage.removeItem("novachat-active-chat");
    }
  }, [activeChatId, isHydrated]);

  // Create Chat
  const createChat = () => {
    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      createAt: Date.now(),
      updateAt: Date.now(),
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);

    return newChat;
  };

  // Delete All Chat
  const deleteAllChats = () => {
    setChats([]);
    setActiveChatId(null);
  };

  // Delete Single Chat
  const deleteSingleChat = (chatId) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));

    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  // Select Chat
  const selectChat = (chatId) => {
    if (chatId) {
      setActiveChatId(chatId);
    }
  };

  // Rename Chat
  const renameChat = (chatId, newTitle) => {
    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) return;

    setChats((prev) => {
      prev.map((chat) => {
        chat.id === chatId
          ? {
              ...chat,
              title: trimmedTitle,
              updateAt: Date.now(),
            }
          : chat;
      });
    });
  };

  return {
    chats,
    setChats,
    activeChatId,
    activeChat,
    createChat,
    deleteAllChats,
    deleteSingleChat,
    selectChat,
    renameChat,
  };
};
export default useConversation;
