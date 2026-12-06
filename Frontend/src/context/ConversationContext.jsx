import { useContext, createContext } from "react";
import useConversations from "../hooks/useConversations";

const ConversationContext = createContext(null);

export function ConversationProvider({ children }) {
  const conversation = useConversations();

  return (
    <ConversationContext.Provider value={conversation}>
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversationContext() {
  const context = useContext(ConversationContext);

  if (!context) {
    throw new Error(
      "useConversationContext must be used inside ConversationProvider",
    );
  }
  return context;
}
