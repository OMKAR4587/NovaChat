import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./features/conversation/components/Sidebar";
import ChatScreen from "./features/chat/components/ChatScreen";
import Modal from "./components/ui/Modal";
import AppLayout from "./app/AppLayout";
import Login from "./features/auth/login";
import Signup from "./features/auth/SignUp";
import UpdatePassword from './features/auth/UpdatePassword'
import ProtectedRoute from "./features/auth/ProtectedRoute";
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
  const handleToggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  // Create new chat
  const handleNewChat = () => {
    const newChat = createChat();
    if (window.innerWidth < 768) setIsSidebarOpen(false);
    return newChat;
  };

  // Delete all chats
  const handleDeleteAll = () => {
    deleteAllChats();
    setIsDeleteAllChat(false);
  };

  // Open delete confirmation modal
  const handleSetChatToDelete = (chatId) => setChatToDelete(chatId);

  // Delete single chat
  const handleDeleteChat = (chatId) => deleteSingleChat(chatId);

  // Select chat
  const handleSelectChat = (chatId) => {
    selectChat(chatId);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // Rename chat
  const handleRenameChat = (chatId, newTitle) => renameChat(chatId, newTitle);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/update/password" element={<UpdatePassword/>}/>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={
            <>
              <AppLayout
                isSidebarOpen={isSidebarOpen}
                sidebar={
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
                }
              >
                <ChatScreen
                  activeChat={activeChat}
                  setChats={setChats}
                  onCreateChat={handleNewChat}
                  onToggleSidebar={handleToggleSidebar}
                />
              </AppLayout>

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
            </>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
