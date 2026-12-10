import { useEffect, useRef } from "react";
import {
  ArrowUp,
  Bot,
  Code2,
  Lightbulb,
  MessageSquare,
  Menu,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

import MessageBubble from "./MessageBubble";
import useChat from "../../../hooks/useChat";

function ChatScreen({ activeChat, setChats, onCreateChat, onToggleSidebar }) {
  const { input, setInput, isLoading, error, retryMessage, sendMessage } =
    useChat({
      activeChat,
      setChats,
      onCreateChat,
    });

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const messages = activeChat?.messages || [];

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  useEffect(() => {
    setInput("");
  }, [activeChat?.id]);

  // Auto resize and reset textarea height
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";

    const contentHeight = textarea.scrollHeight;
    textarea.style.height = `${Math.min(contentHeight, 180)}px`;
    textarea.style.overflowY = contentHeight > 180 ? "auto" : "hidden";
  }, [input]);

  // Auto resize textarea
  const handleInputChange = (e) => {
    setInput(e.target.value);
  };
  // Keyboard handling
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Suggestion handling
  const handleSuggestion = (prompt) => {
    setInput(prompt);

    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const suggestions = [
    {
      icon: Code2,
      title: "Build something",
      description: "Plan a React project",
      prompt: "Help me plan a modern React project",
    },
    {
      icon: Lightbulb,
      title: "Learn something",
      description: "Understand a concept",
      prompt: "Explain React hooks simply with examples",
    },
    {
      icon: MessageSquare,
      title: "Ask anything",
      description: "Start a conversation",
      prompt: "Give me some interesting ideas to explore",
    },
  ];

  return (
    <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#fafafa]">
      {/* Header */}
      <header className="absolute left-0 right-0 top-0 z-20 flex h-14 items-center border-b border-zinc-200/70 bg-[#fafafa]/90 px-4 backdrop-blur-md sm:px-6 sm:hidden">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Open sidebar"
            className="flex size-9 items-center justify-center active:scale-95 md:hidden"
          >
            <Menu size={18} />
          </button>

          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
            NovaChat
          </h2>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto pt-7">
        {messages.length === 0 ? (
          <WelcomeScreen
            suggestions={suggestions}
            onSuggestion={handleSuggestion}
          />
        ) : (
          <ChatMessages
            messages={messages}
            isLoading={isLoading}
            bottomRef={bottomRef}
          />
        )}
      </div>

      {error && (
        <div className="shrink-0 px-3 pb-2 sm:px-6">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <AlertTriangle size={16} className="shrink-0 text-amber-300" />
              <p className="text-xs text-amber-800">{error}</p>
            </div>

            <button
              type="button"
              onClick={retryMessage}
              disabled={isLoading}
              className="flex shrink-0 items-center gap-1.5 rounded-r-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-white active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw />
              Try again
            </button>
          </div>
        </div>
      )}
      {/* Composer */}
      <ChatComposer
        input={input}
        setInput={setInput}
        isLoading={isLoading}
        sendMessage={sendMessage}
        textareaRef={textareaRef}
        onInputChange={handleInputChange}
        onKeyDown={handleKeyDown}
      />
    </main>
  );
}

/* --------------------------------
   Welcome Screen
-------------------------------- */


function WelcomeScreen({ suggestions, onSuggestion }) {
  return (
    <div className="flex min-h-full w-full items-center justify-center bg-linear-to-b from-zinc-50 via-white to-zinc-100/70 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <div className="mx-auto mb-4 flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-zinc-700 to-black text-white shadow-lg shadow-zinc-900/20 sm:mb-5 sm:size-14">
          <Bot size={26} strokeWidth={1.8} />
        </div>

        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 sm:text-xs">
          Welcome to NovaChat
        </p>

        <h1 className="max-w-full text-center text-[clamp(1.75rem,5vw,3rem)] font-bold leading-[1.15] tracking-[-0.045em] text-zinc-900">
          What can I help with?
        </h1>

        <p className="mx-auto mt-3 max-w-70 text-center text-xs leading-[1.7] text-zinc-500 sm:mt-4 sm:max-w-md sm:text-sm sm:leading-6">
          Ask anything. Let's make something amazing.
        </p>

        <div className="mx-auto mt-8 hidden w-full max-w-2xl flex-wrap justify-center gap-3 sm:mt-10 sm:flex">
          {suggestions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onSuggestion(item.prompt)}
                className="group flex min-h-[112px] w-[calc(33.333%-8px)] cursor-pointer flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 px-4 py-4 text-center shadow-sm shadow-zinc-900/[0.03] transition-all duration-200 hover:-translate-y-1 hover:border-zinc-300 hover:bg-white hover:shadow-lg hover:shadow-zinc-900/[0.06] active:scale-[0.98]"
              >
                <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition-all duration-200 group-hover:bg-zinc-900 group-hover:text-white">
                  <Icon size={18} strokeWidth={1.8} />
                </div>

                <h3 className="text-sm font-semibold text-zinc-900">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-zinc-500">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}


/* --------------------------------
   Chat Messages
-------------------------------- */

function ChatMessages({ messages, isLoading, bottomRef }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10 pt-6 sm:px-8">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isLoading && (
        <div className="flex gap-3 py-5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Bot size={20} />
          </div>

          <div className="flex items-center gap-1 pt-2">
            <span className="size-1.5 animate-bounce rounded-full bg-zinc-400" />
            <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:150ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:300ms]" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

/* --------------------------------
   Chat Composer
-------------------------------- */

function ChatComposer({
  input,
  setInput,
  isLoading,
  sendMessage,
  textareaRef,
  onInputChange,
  onKeyDown,
}) {
  return (
    <div className="shrink-0 bg-linear-to-t from-[#fafafa] via-[#fafafa] to-transparent px-3 pb-4 pt-3 sm:px-6 sm:pb-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all focus-within:border-zinc-300 focus-within:shadow-[0_10px_35px_rgba(0,0,0,0.08)]">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={onInputChange}
            onKeyDown={onKeyDown}
            disabled={isLoading}
            rows={1}
            placeholder="Message NovaChat..."
            className="min-h-11 max-h-45 flex-1 resize-none overflow-y-hidden bg-transparent px-3 py-2.5 text-sm leading-6 text-zinc-800 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="button"
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition-all duration-200 hover:bg-zinc-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        </div>

        <p className="mt-2.5 text-center text-[10px] text-zinc-400">
          NovaChat can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}

export default ChatScreen;
