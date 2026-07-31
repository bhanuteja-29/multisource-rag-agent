import { useState, useEffect, useContext } from "react";
import { ChatContext } from "../ChatContext.jsx";
import api from "../services/api.js";
import Modal from "./Modal.jsx";

function Sidebar() {
  const {
    isNewChat,
    setIsNewChat,
    threadId,
    setThreadId,
    chats,
    setChats,
    setMessages,
    setDocuments,
  } = useContext(ChatContext);

  // Track which chat is being renamed and the current input value
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  // Load all chats for the current user on mount
  useEffect(() => {
    async function get_chats() {
      try {
        const response = await api.get("/chats");
        setChats(response.data);
      } catch (err) {
        console.error("Failed to load chats:", err);
      }
    }
    get_chats();
  }, []);

  // ── Delete ──────────────────────────────────────────────────────────────────
  const deleteChat = async (chatId) => {
    try {
      await api.delete(`/chats/${chatId}`);
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));

      // If the deleted chat was open, clear the view
      if (threadId === chatId) {
        setThreadId(null);
        setIsNewChat(false);
        setMessages([]);
        setDocuments([]);
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  // ── Rename ──────────────────────────────────────────────────────────────────

  /**
   * Enter rename mode for a chat.
   * e.stopPropagation() prevents the li onClick from firing
   * (which would switch the active chat).
   */
  const startRename = (e, chat) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  /**
   * Submit the rename. Called on Enter keypress or when the input loses focus.
   * Skips the API call if the title is unchanged or empty.
   */
  const submitRename = async (chatId) => {
    const trimmed = editTitle.trim();
    const original = chats.find((c) => c.id === chatId)?.title;

    // Close edit mode immediately so the UI snaps back even on a slow network
    setEditingId(null);

    if (!trimmed || trimmed === original) return; // nothing to do

    try {
      const response = await api.patch(`/chats/${chatId}`, { title: trimmed });
      // Update only the renamed chat in the list; leave others untouched
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId ? { ...c, title: response.data.title } : c
        )
      );
    } catch (err) {
      console.error("Failed to rename chat:", err);
    }
  };

  /** Enter = save, Escape = cancel without saving */
  const handleRenameKeyDown = (e, chatId) => {
    if (e.key === "Enter") submitRename(chatId);
    if (e.key === "Escape") setEditingId(null);
  };

  return (
    <div className="p-2">
      {/* Brand icon */}
      <div className="row mb-4">
        <div>
          <i className="fa-solid fa-robot"></i>
        </div>
      </div>

      {/* New chat button */}
      <div className="row mb-4">
        <button
          className="newChat border-0 rounded-4 p-2"
          onClick={() => {
            setMessages([]);
            setIsNewChat(true);
          }}
        >
          <i className="fa-regular fa-pen-to-square"></i> New Chat
        </button>
      </div>

      {/* Chat list */}
      <div className="row recents">
        <h6>Recents</h6>
        <ul>
          {chats &&
            chats.map((chat) => (
              <li
                key={chat.id}
                className={`chat-item p-2 rounded-3 d-flex justify-content-between align-items-center ${
                  threadId === chat.id ? "active-chat" : ""
                }`}
                onClick={() => {
                  // Don't switch chats if the user is mid-rename
                  if (editingId === chat.id) return;
                  setIsNewChat(false);
                  setThreadId(chat.id);
                }}
                onDoubleClick={(e) => startRename(e, chat)}
                title="Double-click to rename"
              >
                {/* ── Inline rename input (shown while editing) ── */}
                {editingId === chat.id ? (
                  <input
                    className="rename-input"
                    value={editTitle}
                    autoFocus
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => submitRename(chat.id)}
                    onKeyDown={(e) => handleRenameKeyDown(e, chat.id)}
                    // Prevent the li onClick from firing on input click
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  /* ── Normal title text ── */
                  <span className="chat-title-text">{chat.title}</span>
                )}

                {/* ── Action icons (hidden until hover, via CSS) ── */}
                {editingId !== chat.id && (
                  <div className="chat-actions d-flex gap-2">
                    <i
                      className="fa-solid fa-pencil rename-icon"
                      title="Rename"
                      onClick={(e) => startRename(e, chat)}
                    />
                    <i
                      className="fa-solid fa-trash delete-icon"
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(chat.id);
                      }}
                    />
                  </div>
                )}
              </li>
            ))}
        </ul>

        {/* Create-chat modal, rendered inside the sidebar's DOM subtree */}
        {isNewChat && <Modal />}
      </div>
    </div>
  );
}

export default Sidebar;
