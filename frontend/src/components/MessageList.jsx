import UserMessage from "./UserMessage";
import AssistantMessage from "./AssistantMessage";
import { useContext, useEffect, useRef } from "react";
import { ChatContext } from "../ChatContext.jsx";
import api from "../services/api.js";

export default function MessageList() {
  const { threadId, messages, setMessages, isTyping, documents } =
    useContext(ChatContext);

  /**
   * AUTO-SCROLL
   *
   * messagesEndRef is a sentinel <div> at the very bottom of the list.
   * Whenever `messages` or `isTyping` changes, we scroll it into view.
   *
   * Why useRef + scrollIntoView instead of scrollTop?
   *   scrollIntoView is simpler and works even if the container is nested
   *   inside multiple flex parents — no manual height calculations needed.
   *   The "smooth" behavior gives a polished animation instead of a jarring jump.
   */
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll when new messages arrive or when the typing indicator appears
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Fetch message history when the user switches to a different chat
  useEffect(() => {
    if (!threadId) return;
    async function get_messages() {
      try {
        const response = await api.get(`/chats/${threadId}/messages`);
        setMessages(response.data);
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    }
    get_messages();
  }, [threadId]);

  return (
    <div className="message-list flex-grow-1 overflow-auto p-3">
      {/* Empty state — changes based on whether documents are uploaded */}
      {messages.length === 0 && !isTyping && documents.length === 0 && (
        <div className="empty-state text-center mt-5">
          <i className="fa-solid fa-file-pdf fa-3x mb-3 text-muted"></i>
          <h6 className="text-muted">Upload a PDF and start asking questions</h6>
        </div>
      )}
      {messages.length === 0 && !isTyping && documents.length > 0 && (
        <div className="empty-state text-center mt-5">
          <i className="fa-solid fa-comments fa-3x mb-3 text-muted"></i>
          <h6 className="text-muted">Ask a question about your document</h6>
        </div>
      )}

      {/* Conversation history */}
      {messages.map((message, index) =>
        message.role === "user" ? (
          <UserMessage key={message.id || `user-${index}`} message={message.content} />
        ) : (
          <AssistantMessage
            message={message.content}
            // Only animate the very last assistant message (the freshly generated one)
            animate={index === messages.length - 1}
            key={message.id || `assistant-${index}`}
          />
        ),
      )}

      {/* ── Typing indicator ─────────────────────────────────────
       *  Rendered when the backend is generating a response.
       *  Three bouncing dots mimic ChatGPT's "thinking" animation.
       *  CSS for the animation is in App.css (.typing-indicator).
       */}
      {isTyping && (
        <div className="d-flex mb-3">
          <div className="typing-indicator p-3 rounded-4 border shadow-sm">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>
      )}

      {/* Invisible sentinel — scroll target.
       *  Placed after all messages + typing indicator so scrollIntoView
       *  always scrolls past the last visible element.
       */}
      <div ref={messagesEndRef} />
    </div>
  );
}
