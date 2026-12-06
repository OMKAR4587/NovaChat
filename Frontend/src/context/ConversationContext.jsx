import { useContext, createContext } from "react";
import useConversations from "../hooks/useConversations";

const ConversationContext = createContext(null);

export function ConversationProvider({ childern }) {
  const conversation = useConversations();

  return (
    <ConversationContext.Provider value={conversation}>
      {childern}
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
