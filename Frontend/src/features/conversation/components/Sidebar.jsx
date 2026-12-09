import { useEffect, useState } from "react";

import {
  Bot,
  PanelLeft,
  SquarePen,
  Search,
  Ellipsis,
  Pencil,
  Trash2,
  UserRound,
  ChevronDown,
  MessageSquare,
  X,
} from "lucide-react";
import RenameModal from "../../../components/ui/RenameModal";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [renamingChat, setRenamingChat] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest("[data-chat-menu]")) {
        setOpenMenuId(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenMenuId(null);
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

  // Rename conversation
  // Open rename modal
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
  const icon = isHovered ? <PanelLeft size={18} /> : <Bot size={24} />;

  return (
    <div className="flex h-full w-full flex-col bg-white p-3">
      {/* ================= BRAND / HEADER ================= */}

      <div
        className={`
          relative flex items-center px-2 py-3
          ${isSidebarOpen ? "gap-3" : "justify-center"}
        `}
      >
        {/* Logo and toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          onMouseEnter={() =>
            isSidebarOpen ? setIsHovered(false) : setIsHovered(true)
          }
          onMouseLeave={() => setIsHovered(false)}
          className="
            flex size-8 shrink-0 cursor-pointer
            items-center justify-center
            rounded-xl bg-zinc-900 text-white
            transition-transform duration-200
            hover:scale-105
            active:scale-95
          "
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {icon}
        </button>

        {/* Brand name */}
        {isSidebarOpen && (
          <div className="min-w-0 overflow-hidden whitespace-nowrap">
            <h1 className="text-sm font-semibold tracking-tight text-zinc-900">
              NovaChat
            </h1>

            <p className="text-xs text-zinc-500">Your AI assistant</p>
          </div>
        )}

        {/* Desktop close sidebar button */}
        {isSidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="
              ml-auto hidden size-8 shrink-0 cursor-pointer
              items-center justify-center rounded-lg
              text-zinc-500 transition-colors duration-200
              hover:bg-zinc-100 hover:text-zinc-900
              active:scale-95 md:flex
            "
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeft size={19} />
          </button>
        )}
      </div>

      {/* ================= MAIN NAVIGATION ================= */}

      <div className="shrink-0 space-y-2 pt-3">
        {/* New Chat */}
        <button
          type="button"
          onClick={onNewChat}
          title={!isSidebarOpen ? "New chat" : undefined}
          aria-label="New chat"
          className={`
            flex w-full items-center rounded-xl
             text-sm font-medium cursor-pointer
            transition hover:bg-zinc-100
            active:scale-[0.98]
            ${isSidebarOpen ? "gap-3 px-3 py-2.5" : "justify-center px-0 py-2.5"}
          `}
        >
          <SquarePen className="shrink-0" size={isSidebarOpen ? 18 : 22} />

          {isSidebarOpen && <span>New chat</span>}
        </button>

        {/* Search */}
        {isSidebarOpen && (
          <div className="relative">
            <Search
              size={17}
              className="
                absolute left-3 top-1/2
                -translate-y-1/2 text-zinc-400
              "
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="
                w-full rounded-xl border border-zinc-200
                bg-zinc-50 py-2 pl-9 pr-9 text-sm
                text-zinc-800 outline-none transition
                placeholder:text-zinc-400
                focus:border-zinc-400 focus:bg-white
              "
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="
                  absolute right-2 top-1/2
                  flex size-6 -translate-y-1/2
                  items-center justify-center rounded-md
                  text-zinc-400 hover:bg-zinc-200
                "
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ================= CONVERSATIONS ================= */}

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {isSidebarOpen && (
          <>
            {/* Section heading */}
            <div className="mb-3 flex items-center justify-between px-1">
              <p
                className="
                text-[11px] font-semibold uppercase
                tracking-wider text-zinc-400
              "
              >
                Your conversations
              </p>

              {chats.length > 0 && (
                <span className="text-[11px] text-zinc-400">
                  {filteredChats.length}
                </span>
              )}
            </div>

            {/* Empty state */}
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
              <div className="space-y-1 cursor-pointer">
                {filteredChats.map((chat) => {
                  const isActive = chat.id === activeChatId;

                  return (
                    <div
                      key={chat.id}
                      className={`
                        group flex items-center gap-1 
                        rounded-xl px-2 py-1.5 transition
                        ${isActive ? "bg-zinc-100" : "hover:bg-zinc-50"}
                      `}
                    >
                      {/* Select chat */}
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onSelectChat(chat.id);
                        }}
                        className={`
                          min-w-0 flex-1 truncate py-1
                          text-left text-[13px] cursor-pointer
                          ${
                            isActive
                              ? "font-semibold text-zinc-900"
                              : "text-zinc-600"
                          }
                        `}
                      >
                        {chat.title}
                      </button>

                      {/* Chat actions */}
                      <div
                        data-chat-menu
                        className="relative shrink-0 cursor-pointer"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === chat.id ? null : chat.id,
                            )
                          }
                          aria-label={`Actions for ${chat.title}`}
                          aria-expanded={openMenuId === chat.id}
                          className="
                            flex size-7 items-center cursor-pointer justify-center
                            rounded-lg text-zinc-400 opacity-100
                            transition hover:bg-zinc-200
                            hover:text-zinc-800
                            md:opacity-0
                            md:group-hover:opacity-100
                          "
                        >
                          <Ellipsis size={18} />
                        </button>

                        {/* Rename / Delete menu */}
                        {openMenuId === chat.id && (
                          <div
                            className="
                            absolute right-0 top-8 z-50 w-36 cursor-pointer
                            rounded-xl border border-zinc-200
                            bg-white p-1 shadow-xl
                          "
                          >
                            <button
                              type="button"
                              onClick={() => handleRename(chat)}
                              className="
                                flex w-full items-center gap-2
                                rounded-lg px-3 py-2 text-left
                                text-xs text-zinc-700
                                hover:bg-zinc-100 cursor-pointer
                              "
                            >
                              <Pencil size={14} />
                              Rename
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDeleteChat(chat.id);
                              }}
                              className="
                                flex w-full items-center gap-2
                                rounded-lg px-3 py-2 text-left
                                text-xs text-red-600 cursor-pointer
                                hover:bg-red-50
                              "
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ================= BOTTOM SECTION ================= */}

      <div className="shrink-0 border-t border-zinc-100 ">
        {/* Delete all conversations */}
        {chats.length > 0 && (
          <button
            type="button"
            onClick={() => setIsDeleteAllChat(!isDeleteAllChat)}
            title={!isSidebarOpen ? "Delete all conversations" : undefined}
            aria-label="Delete all conversations"
            className={`
             mb-2 flex w-full items-center rounded-xl
             py-2.5 text-xs font-medium cursor-pointer
            text-zinc-500 transition
            hover:bg-red-50 hover:text-red-600
             ${isSidebarOpen ? "gap-3 px-3" : "justify-center px-0 py-3"}
`}
          >
            <Trash2 className="shrink-0" size={isSidebarOpen ? 17 : 20} />

            {isSidebarOpen && <span>Delete all conversations</span>}
          </button>
        )}

        {/* Guest profile */}
        <button
          type="button"
          title="Guest profile"
          className={`
            flex w-full items-center rounded-xl p-2
            transition hover:bg-zinc-100 cursor-pointer
            ${isSidebarOpen ? "gap-3" : "justify-center"}
          `}
        >
          <div
            className="
            flex size-9 shrink-0 items-center justify-center
            rounded-full bg-amber-100 text-amber-700
          "
          >
            <UserRound size={18} />
          </div>

          {isSidebarOpen && (
            <>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-xs font-semibold text-zinc-800">
                  Guest User
                </p>

                <p className="text-[11px] text-zinc-400">Local workspace</p>
              </div>

              <ChevronDown size={16} className="text-zinc-400" />
            </>
          )}
        </button>
      </div>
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
