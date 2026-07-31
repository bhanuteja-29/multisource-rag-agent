import { createContext, useState } from "react";

export const ChatContext = createContext(null);

export function MyContextProvider({ children }) {
  const [isNewChat, setIsNewChat] = useState(false);
  const [threadId, setThreadId] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // isTyping is specifically for the AI response typing indicator.
  // It differs from isLoading: isLoading disables buttons (upload + send),
  // while isTyping only shows the "..." animation in the message list.
  // This way the upload spinner and the chat typing indicator are decoupled.
  const [isTyping, setIsTyping] = useState(false);

  const [documents, setDocuments] = useState([]);

  const sharedState = {
    isNewChat,
    setIsNewChat,
    threadId,
    setThreadId,
    chats,
    setChats,
    messages,
    setMessages,
    isLoading,
    setIsLoading,
    isTyping,
    setIsTyping,
    documents,
    setDocuments,
  };

  return (
    <ChatContext.Provider value={sharedState}>{children}</ChatContext.Provider>
  );
}
