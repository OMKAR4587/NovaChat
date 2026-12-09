import { useState } from "react"
import Sidebar from "./features/conversation/components/Sidebar";
import ChatScreen from "./features/chat/components/ChatScreen";
import Modal from "./components/ui/Modal";

import { useConversationContext } from "./context/ConversationContext";

function App() {
  const {
    chats,
    setChats,
    activeChat,
    activeChatId,
    createChat,
    deleteAllChats,
    deleteSingleChat,
    selectChat,
    renameChat,
  } = useConversationContext();

  // UI states
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDeleteAllChat, setIsDeleteAllChat] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);

  // Toggle sidebar
  const handleToggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Create new chat
  const handleNewChat = () => {
    const newChat = createChat();

    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }

    return newChat;
  };

  // Delete all chats
  const handleDeleteAll = () => {
    deleteAllChats();
    setIsDeleteAllChat(false);
  };

  // Open delete confirmation modal
  const handleSetChatToDelete = (chatId) => {
    setChatToDelete(chatId);
  };

  // Delete single chat
  const handleDeleteChat = (chatId) => {
    deleteChat(chatId);
  };

  // Select chat
  const handleSelectChat = (chatId) => {
    selectChat(chatId);

    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Rename chat
  const handleRenameChat = (chatId, newTitle) => {
    renameChat(chatId, newTitle);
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
