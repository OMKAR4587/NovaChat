import { useEffect, useState } from "react";

import Sidebar from "./features/conversation/components/Sidebar";
import ChatScreen from "./features/chat/components/ChatScreen";
import Modal from "./components/ui/Modal";

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDeleteAllChat, setIsDeleteAllChat] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);
  const [chatToRename, setChatToRename] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  // Get the currently active chat
  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  // Load chats and active chat ID from localStorage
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

  // Save chats to localStorage
  useEffect(() => {
    if (!isHydrated) return;

    localStorage.setItem("novachat-chats", JSON.stringify(chats));
  }, [chats, isHydrated]);

  // Save the active chat ID to localStorage
  useEffect(() => {
    if (!isHydrated) return;

    if (activeChatId) {
      localStorage.setItem("novachat-active-chat", activeChatId);
    } else {
      localStorage.removeItem("novachat-active-chat");
    }
  }, [activeChatId, isHydrated]);

  // Toggle the sidebar
  const handleToggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Create a new chat
  const handleNewChat = () => {
    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);

    // Close the sidebar on mobile
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }

    return newChat;
  };

  // Rename an existing chat
  const handleRenameChat = (chatId, newTitle) => {
    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title: trimmedTitle,
              updatedAt: Date.now(),
            }
          : chat,
      ),
    );
  };

  // Delete all chats
  const handleDeleteAll = () => {
    setChats([]);
    setActiveChatId(null);
    setIsDeleteAllChat(false);
  };

  // Delete a single chat
  const handleDeleteChat = (chatId) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));

    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  // Open the delete confirmation modal for a chat
  const handleSetChatToDelete = (chatId) => {
    setChatToDelete(chatId);
  };

  // Select an existing chat
  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);

    // Close the sidebar on mobile
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-[#fafafa]">
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={handleToggleSidebar}
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          border-r border-zinc-200 bg-white
          transition-all duration-300 ease-in-out
          md:relative md:z-auto
          ${
            isSidebarOpen
              ? "w-72 translate-x-0"
              : "w-16 -translate-x-full md:translate-x-0"
          }
        `}
      >
        <Sidebar
          onDeleteChat={handleSetChatToDelete}
          isDeleteAllChat={isDeleteAllChat}
          setIsDeleteAllChat={setIsDeleteAllChat}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={handleToggleSidebar}
          onNewChat={handleNewChat}
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onRenameChat={handleRenameChat}
        />
      </aside>

      {/* Main chat area */}
      <ChatScreen
        activeChat={activeChat}
        setChats={setChats}
        onCreateChat={handleNewChat}
        onToggleSidebar={handleToggleSidebar}
        isSidebarOpen={isSidebarOpen}
      />

      {/* Delete confirmation modal */}
      {(isDeleteAllChat || chatToDelete) && (
        <Modal
          chats={chats}
          onDeleteAll={handleDeleteAll}
          setIsDeleteAllChat={setIsDeleteAllChat}
          isDeleteAllChat={isDeleteAllChat}
          chatToDelete={chatToDelete}
          onDeleteChat={() => {
            handleDeleteChat(chatToDelete);
            setChatToDelete(null);
          }}
          onCancelDelete={() => setChatToDelete(null)}
        />
      )}
    </div>
  );
}

export default App;
