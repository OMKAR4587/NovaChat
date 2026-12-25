import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bot,
  PanelLeft,
  SquarePen,
  Search,
  Ellipsis,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  X,
  Pin,
  Eye,
  EyeOff,
  KeyRound,
  PinOff,
  LogOut,
  MessageSquareDot,
} from "lucide-react";
import RenameModal from "../../../components/ui/RenameModal";
import { useConversationContext } from "../../../context/ConversationContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../service/supabase";

function Sidebar({
  isSidebarOpen,
  onToggleSidebar,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  setIsDeleteAllChat,
  isDeleteAllChat,
  chats = [],
  activeChatId,
  onSelectChat,
}) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { togglePinChat } = useConversationContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [renamingChat, setRenamingChat] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [showPinned, setShowPinned] = useState(true);
  const [showRecent, setShowRecent] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeSidePanel, setActiveSidePanel] = useState(null);

  const [newPassword, setNewPassword] = useState("");
  const [showSetPassword, setShowSetPassword] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const isGoogleUser = user?.identities?.some(
    (identity) => identity.provider === "google",
  );
  // password reset

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      setIsUpdatingPassword(true);

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setPasswordSuccess("Password added successfully!");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      setPasswordError(error.message || "Failed to update password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const closeSetPassword = () => {
    setShowSetPassword(false);
    setNewPassword("");
    setConfirmNewPassword("");
    setPasswordError("");
    setPasswordSuccess("");
  };

  // Close dropdowns and side panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest("[data-chat-menu]")) setOpenMenuId(null);
      if (!event.target.closest("[data-profile-menu]"))
        setShowProfileMenu(false);

      if (
        !event.target.closest("[data-side-panel]") &&
        !event.target.closest("[data-side-panel-trigger]")
      ) {
        setActiveSidePanel(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setShowProfileMenu(false);
        setActiveSidePanel(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Search conversations
  const filteredChats = chats.filter((chat) =>
    (chat.title || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Separate pinned and recent conversations
  const pinnedChats = filteredChats.filter((chat) => chat.isPinned);
  const recentChats = filteredChats.filter((chat) => !chat.isPinned);

  // handle log out
  const handleLogout = async () => {
    try {
      await signOut();
      setShowProfileMenu(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  };

  // Open side panel
  const handleSidePanel = (panel) => {
    setActiveSidePanel((prev) => (prev === panel ? null : panel));
    setSearchQuery("");
  };

  // Select chat from side panel
  const handlePanelChatSelect = (chatId) => {
    setActiveSidePanel(null);
    onSelectChat(chatId);
  };

  // Rename conversation
  const handleRename = (chat) => {
    setOpenMenuId(null);
    setRenamingChat(chat);
    setRenameValue(chat.title);
  };

  // Close rename modal
  const handleCloseRename = () => {
    setRenamingChat(null);
    setRenameValue("");
  };

  // Save renamed conversation
  const handleSaveRename = (event) => {
    event.preventDefault();
    const trimmedTitle = renameValue.trim();

    if (!trimmedTitle || !renamingChat) return;

    onRenameChat(renamingChat.id, trimmedTitle);
    handleCloseRename();
  };

  // Sidebar logo hover icon
  const icon = isHovered ? (
    <PanelLeft size={18} />
  ) : (
    <img src="/logo.png" alt="NovaChat" className="size-24 object-contain" />
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-white p-3">
      {/* BRAND / HEADER */}
      <div
        className={`relative flex items-center  ${isSidebarOpen ? "gap-3" : "justify-center"}`}
      >
        <button
          type="button"
          onClick={onToggleSidebar}
          onMouseEnter={() =>
            isSidebarOpen ? setIsHovered(false) : setIsHovered(true)
          }
          onMouseLeave={() => setIsHovered(false)}
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-zinc-500 transition-transform duration-200 hover:scale-105 active:scale-95"
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {icon}
        </button>

        {isSidebarOpen && (
          <div className="min-w-0 overflow-hidden whitespace-nowrap">
            <h1 className="text-sm font-semibold tracking-tight text-zinc-900">
              NovaChat
            </h1>
            <p className="text-xs text-zinc-500">Your AI assistant</p>
          </div>
        )}

        {isSidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="ml-auto  size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors duration-200 hover:bg-zinc-100 hover:text-zinc-900 active:scale-95 md:flex"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeft size={19} />
          </button>
        )}
      </div>

      {/* MAIN NAVIGATION */}
      <div className="shrink-0 space-y-2 pt-3">
        <button
          type="button"
          onClick={onNewChat}
          title={!isSidebarOpen ? "New chat" : undefined}
          aria-label="New chat"
          className={`flex h-10 w-full cursor-pointer items-center rounded-lg text-sm font-medium transition hover:bg-zinc-100 active:scale-[0.98] ${isSidebarOpen ? "gap-3 px-3" : "justify-center"}`}
        >
          <SquarePen size={18} strokeWidth={1.8} className="shrink-0" />
          {isSidebarOpen && <span>New chat</span>}
        </button>

        {isSidebarOpen && (
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-9 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {!isSidebarOpen && (
          <div className="flex flex-col items-center gap-2">
            {/* SEARCH ICON + PANEL */}
            <div className="relative">
              <button
                type="button"
                data-side-panel-trigger
                onClick={() => handleSidePanel("search")}
                title="Search conversations"
                aria-label="Search conversations"
                className={`flex size-10 cursor-pointer items-center justify-center rounded-xl transition-all duration-200 ${activeSidePanel === "search" ? "bg-zinc-900 text-white shadow-md" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"}`}
              >
                <Search size={19} strokeWidth={1.8} />
              </button>

              {activeSidePanel === "search" && (
                <div
                  data-side-panel
                  className="absolute left-full top-0 z-[9999] ml-3 flex h-fit max-h-[min(24rem,calc(100dvh-24px))] w-72 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/15 animate-in fade-in slide-in-from-left-2 duration-200"
                >
                  <div className="flex h-14 shrink-0 items-center border-b border-zinc-100 bg-zinc-50/80 px-4">
                    <div className="flex items-center gap-2.5">
                      {/* <div className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-200"><Search size={16} /></div> */}
                      <h2 className="text-sm font-semibold text-zinc-800">
                        Search chats
                      </h2>
                    </div>
                  </div>

                  <div className="flex flex-col p-3">
                    <div className="relative mb-3 shrink-0">
                      <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        autoFocus
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search conversations..."
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-9 pr-8 text-sm outline-none transition focus:border-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-100"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-200"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 space-y-1 overflow-y-auto">
                      {filteredChats.length > 0 ? (
                        filteredChats.map((chat) => (
                          <button
                            key={chat.id}
                            type="button"
                            onClick={() => handlePanelChatSelect(chat.id)}
                            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${chat.id === activeChatId ? "bg-zinc-100 text-zinc-900" : "text-zinc-600 hover:bg-zinc-50"}`}
                          >
                            <MessageSquare
                              size={15}
                              className="shrink-0 text-zinc-400"
                            />
                            <span className="truncate">{chat.title}</span>
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-6 text-center text-xs text-zinc-400">
                          {searchQuery
                            ? "No matching conversations"
                            : "No conversations yet"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PINNED ICON + PANEL */}
            <div className="relative">
              <button
                type="button"
                data-side-panel-trigger
                onClick={() => handleSidePanel("pinned")}
                title="Pinned conversations"
                aria-label="Pinned conversations"
                className={`flex size-10 cursor-pointer items-center justify-center rounded-xl transition-all duration-200 ${activeSidePanel === "pinned" ? "bg-zinc-900 text-white shadow-md" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"}`}
              >
                <Pin size={19} strokeWidth={1.8} />
              </button>

              {activeSidePanel === "pinned" && (
                <div
                  data-side-panel
                  className="absolute left-full top-0 z-[9999] ml-3 flex h-fit max-h-[min(24rem,calc(100dvh-24px))] w-72 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/15 animate-in fade-in slide-in-from-left-2 duration-200"
                >
                  <div className="flex h-14 shrink-0 items-center border-b border-zinc-100 bg-zinc-50/80 px-4">
                    <div className="flex items-center gap-2.5">
                      {/* <div className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-200"><Pin size={16} /></div> */}
                      <h2 className="text-sm font-semibold text-zinc-800">
                        Pinned chats
                      </h2>
                    </div>
                  </div>

                  <div className="max-h-80 space-y-1 overflow-y-auto p-3">
                    {pinnedChats.length > 0 ? (
                      pinnedChats.map((chat) => (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() => handlePanelChatSelect(chat.id)}
                          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${chat.id === activeChatId ? "bg-zinc-100 text-zinc-900" : "text-zinc-600 hover:bg-zinc-100"}`}
                        >
                          {/* <Pin size={15} className="shrink-0 text-zinc-400" /> */}
                          <span className="truncate">{chat.title}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-6 text-center text-xs text-zinc-400">
                        No pinned conversations
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* RECENT ICON + PANEL */}
            <div className="relative">
              <button
                type="button"
                data-side-panel-trigger
                onClick={() => handleSidePanel("recent")}
                title="Recent conversations"
                aria-label="Recent conversations"
                className={`flex size-10 cursor-pointer items-center justify-center rounded-xl transition-all duration-200 ${activeSidePanel === "recent" ? "bg-zinc-900 text-white shadow-md" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"}`}
              >
                <MessageSquareDot size={19} strokeWidth={1.8} />
              </button>

              {activeSidePanel === "recent" && (
                <div
                  data-side-panel
                  className="absolute left-full top-0 z-[9999] ml-3 flex h-fit max-h-[min(24rem,calc(100dvh-24px))] w-72 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/15 animate-in fade-in slide-in-from-left-2 duration-200"
                >
                  <div className="flex h-14 shrink-0 items-center border-b border-zinc-100 bg-zinc-50/80 px-4">
                    <div className="flex items-center gap-2.5">
                      {/* <div className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-200"><MessageSquareDot size={16} /></div> */}
                      <h2 className="text-sm font-semibold text-zinc-800">
                        Recent chats
                      </h2>
                    </div>
                  </div>

                  <div className="max-h-80 space-y-1 overflow-y-auto p-3">
                    {recentChats.length > 0 ? (
                      recentChats.map((chat) => (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() => handlePanelChatSelect(chat.id)}
                          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${chat.id === activeChatId ? "bg-zinc-100 text-zinc-900" : "text-zinc-600 hover:bg-zinc-50"}`}
                        >
                          <MessageSquare
                            size={15}
                            className="shrink-0 text-zinc-400"
                          />
                          <span className="truncate">{chat.title}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-6 text-center text-xs text-zinc-400">
                        No recent conversations
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CONVERSATIONS */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {isSidebarOpen && (
          <>
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Your conversations
              </p>
            </div>

            {filteredChats.length === 0 ? (
              <div className="rounded-xl px-3 py-6 text-center">
                <MessageSquare
                  size={22}
                  className="mx-auto mb-2 text-zinc-300"
                />
                <p className="text-xs font-medium text-zinc-500">
                  {searchQuery
                    ? "No matching conversations"
                    : "No conversations yet"}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {searchQuery
                    ? "Try another search"
                    : "Start a new chat to get started"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* PINNED SECTION DROPDOWN */}
                {pinnedChats.length > 0 && (
                  <section>
                    <button
                      type="button"
                      onClick={() => setShowPinned((prev) => !prev)}
                      className="flex w-full cursor-pointer items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-700"
                    >
                      <span className="flex items-center gap-2">
                        <Pin size={13} /> Pinned
                      </span>
                      {showPinned ? (
                        <ChevronDown size={15} />
                      ) : (
                        <ChevronRight size={15} />
                      )}
                    </button>

                    {showPinned && (
                      <div className="mt-1 space-y-1">
                        {pinnedChats.map((chat) => (
                          <div
                            key={chat.id}
                            className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 transition ${chat.id === activeChatId ? "bg-zinc-100" : "hover:bg-zinc-50"}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onSelectChat(chat.id);
                              }}
                              className={`min-w-0 flex-1 cursor-pointer truncate py-1 text-left text-[13px] ${chat.id === activeChatId ? "font-semibold text-zinc-900" : "text-zinc-600"}`}
                            >
                              {chat.title}
                            </button>

                            <div data-chat-menu className="relative shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) =>
                                    prev === chat.id ? null : chat.id,
                                  )
                                }
                                aria-label={`Actions for ${chat.title}`}
                                className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 md:opacity-0 md:group-hover:opacity-100"
                              >
                                <Ellipsis size={18} />
                              </button>

                              {openMenuId === chat.id && (
                                <div className="absolute right-0 top-8 z-50 w-36 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      togglePinChat(chat.id);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100"
                                  >
                                    <PinOff size={14} /> Unpin
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRename(chat)}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100"
                                  >
                                    <Pencil size={14} /> Rename
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onDeleteChat(chat.id);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {/* RECENT SECTION DROPDOWN */}
                {recentChats.length > 0 && (
                  <section>
                    <button
                      type="button"
                      onClick={() => setShowRecent((prev) => !prev)}
                      className="flex w-full cursor-pointer items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-700"
                    >
                      <span className="flex items-center gap-2">
                        <MessageSquareDot size={13} /> Recents
                      </span>
                      {showRecent ? (
                        <ChevronDown size={15} />
                      ) : (
                        <ChevronRight size={15} />
                      )}
                    </button>

                    {showRecent && (
                      <div className="mt-1 space-y-1">
                        {recentChats.map((chat) => (
                          <div
                            key={chat.id}
                            className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 transition ${chat.id === activeChatId ? "bg-zinc-100" : "hover:bg-zinc-50"}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onSelectChat(chat.id);
                              }}
                              className={`min-w-0 flex-1 cursor-pointer truncate py-1 text-left text-[13px] ${chat.id === activeChatId ? "font-semibold text-zinc-900" : "text-zinc-600"}`}
                            >
                              {chat.title}
                            </button>

                            <div data-chat-menu className="relative shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) =>
                                    prev === chat.id ? null : chat.id,
                                  )
                                }
                                aria-label={`Actions for ${chat.title}`}
                                className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 md:opacity-0 md:group-hover:opacity-100"
                              >
                                <Ellipsis size={18} />
                              </button>

                              {openMenuId === chat.id && (
                                <div className="absolute right-0 top-8 z-50 w-36 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      togglePinChat(chat.id);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100"
                                  >
                                    <Pin size={14} /> Pin chat
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRename(chat)}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100"
                                  >
                                    <Pencil size={14} /> Rename
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onDeleteChat(chat.id);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* BOTTOM SECTION */}
      <div className="shrink-0 border-t border-zinc-100">
        {chats.length > 0 && (
          <button
            type="button"
            onClick={() => setIsDeleteAllChat(!isDeleteAllChat)}
            title={!isSidebarOpen ? "Delete all conversations" : undefined}
            aria-label="Delete all conversations"
            className={`mb-2 flex h-10 w-full cursor-pointer items-center rounded-lg text-xs font-medium text-zinc-500 transition hover:bg-red-50 hover:text-red-600 ${isSidebarOpen ? "gap-3 px-3" : "justify-center"}`}
          >
            <Trash2 size={18} strokeWidth={1.8} className="shrink-0" />
            {isSidebarOpen && <span>Delete all conversations</span>}
          </button>
        )}

        {/* ACCOUNT MENU */}
        <div data-profile-menu className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-expanded={showProfileMenu}
            title={user?.email || "My Account"}
            className={`flex w-full cursor-pointer items-center rounded-xl border border-transparent p-2 transition-all duration-200 hover:border-zinc-200 hover:bg-zinc-50 ${isSidebarOpen ? "gap-3" : "justify-center"}`}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white ring-2 ring-zinc-100">
              {user?.email?.charAt(0).toUpperCase() || "U"}
            </div>

            {isSidebarOpen && (
              <>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-semibold text-zinc-800">
                    My Account
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">
                    {user?.email || "User"}
                  </p>
                </div>
                <ChevronDown
                  size={16}
                  className={`text-zinc-400 transition-transform ${showProfileMenu ? "rotate-180" : ""}`}
                />
              </>
            )}
          </button>

          {showProfileMenu && (
            <div
              className={`absolute bottom-full z-50 mb-2 w-56 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl shadow-zinc-900/10 animate-in fade-in slide-in-from-bottom-2 duration-200 ${isSidebarOpen ? "left-0" : "left-12"}`}
            >
              <div className="flex items-center gap-3 px-3 py-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white">
                  {user?.email?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-800">
                    Signed in
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="my-1 border-t border-zinc-100" />

              {isGoogleUser && (
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowSetPassword(true);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100"
                >
                  <KeyRound size={17} />
                  <span>Set Password</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={17} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showSetPassword &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">
                    Set Password
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    Add a password to your Google account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeSetPassword}
                  className="cursor-pointer rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSetPassword} className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                    New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={6}
                      required
                      className="w-full rounded-xl border border-zinc-200 px-4 py-3 pr-12 text-sm outline-none focus:border-zinc-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-900"
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <input
                      type={showConfirmNewPassword ? "text" : "password"}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      minLength={6}
                      required
                      className="w-full rounded-xl border border-zinc-200 px-4 py-3 pr-12 text-sm outline-none focus:border-zinc-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-900"
                    >
                      {showConfirmNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <p className="text-sm text-red-600">{passwordError}</p>
                )}

                {passwordSuccess && (
                  <p className="text-sm text-green-600">{passwordSuccess}</p>
                )}

                <button
                  type="submit"
                  disabled={isUpdatingPassword || !!passwordSuccess}
                  className="w-full cursor-pointer rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUpdatingPassword ? "Updating..." : "Set Password"}
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}

      <RenameModal
        isOpen={Boolean(renamingChat)}
        chat={renamingChat}
        value={renameValue}
        onChange={setRenameValue}
        onClose={handleCloseRename}
        onSave={handleSaveRename}
      />
    </div>
  );
}

export default Sidebar;
