
import { useState, useEffect, useRef } from "react";
import { supabase } from "../service/supabase";
import { useAuth } from "../context/AuthContext";

const useConversations = () => {
  const { user, isAuthLoading } = useAuth();

  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadSuccessful, setIsLoadSuccessful] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  // Keep database writes in order
  const saveQueue = useRef(Promise.resolve());

  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  // Load conversations for the signed-in user
  useEffect(() => {
    if (isAuthLoading) return;

    let isCancelled = false;

    const loadChats = async () => {
      setIsHydrated(false);
      setIsLoadSuccessful(false);
      setChats([]);
      setActiveChatId(null);

      if (!user) {
        setIsHydrated(true);
        return;
      }

      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (isCancelled) return;

      if (error) {
        console.error("Failed to load conversations:", error);
        setIsHydrated(true);
        return;
      }

      const loadedChats = data.map((chat) => ({
        id: chat.id,
        title: chat.title,
        messages: chat.messages,
        isPinned: chat.is_pinned,
        createdAt: chat.created_at,
        updatedAt: chat.updated_at,
      }));

      setChats(loadedChats);

      const savedActiveId = localStorage.getItem(
        `novachat-active-chat-${user.id}`
      );

      if (loadedChats.some((chat) => chat.id === savedActiveId)) {
        setActiveChatId(savedActiveId);
      }

      setIsLoadSuccessful(true);
      setIsHydrated(true);
    };

    loadChats();

    return () => {
      isCancelled = true;
    };
  }, [user, isAuthLoading]);

  // Save conversations to Supabase in order
  useEffect(() => {
    if (!isHydrated || !isLoadSuccessful || isAuthLoading || !user) return;

    let isCancelled = false;

    const userId = user.id;

    const rows = chats.map((chat) => ({
      id: chat.id,
      user_id: userId,
      title: chat.title,
      messages: chat.messages,
      is_pinned: chat.isPinned,
      created_at: chat.createdAt,
      updated_at: chat.updatedAt,
    }));

    saveQueue.current = saveQueue.current
      .catch(() => {})
      .then(async () => {
        if (isCancelled) return;

        if (rows.length > 0) {
          const { error } = await supabase
            .from("conversations")
            .upsert(rows, { onConflict: "id" });

          if (error) {
            console.error("Failed to save conversations:", error);
            return;
          }
        }

        if (isCancelled) return;

        let deleteQuery = supabase
          .from("conversations")
          .delete()
          .eq("user_id", userId);

        if (rows.length > 0) {
          const chatIds = rows.map((chat) => chat.id);
          deleteQuery = deleteQuery.not("id", "in", `(${chatIds.join(",")})`);
        }

        const { error } = await deleteQuery;

        if (error) {
          console.error("Failed to sync deleted conversations:", error);
        }
      });
    
    return () => {
      isCancelled = true;
    };
  }, [chats, isHydrated, isLoadSuccessful, isAuthLoading, user]);

  // Save active chat separately for each user
  useEffect(() => {
    if (!isHydrated || isAuthLoading || !user) return;

    const key = `novachat-active-chat-${user.id}`;

    if (activeChatId) {
      localStorage.setItem(key, activeChatId);
    } else {
      localStorage.removeItem(key);
    }
  }, [activeChatId, isHydrated, isAuthLoading, user]);

  // Create chat
  const createChat = () => {
    const now = Date.now();

    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      isPinned: false,
      createdAt: now,
      updatedAt: now,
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
          ? { ...chat, isPinned: !chat.isPinned, updatedAt: Date.now() }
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

export default useConversations;
