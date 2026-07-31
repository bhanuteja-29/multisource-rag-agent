import { useState, useContext } from "react";
import api from "../services/api.js";
import { ChatContext } from "../ChatContext";

export default function Modal() {
  const { isNewChat, setIsNewChat, threadId, setThreadId, chats, setChats } =
    useContext(ChatContext);

  const [chatTitle, setChatTitle] = useState("");
  const [activeChat, setActiveChat] = useState("General Chat");

  const handleCancel = () => {
    setChatTitle(""); // Clear input
    setIsNewChat(false); // Hide modal
    // setIsNewChat(false)
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!chatTitle.trim()) return;

    try {
      // BUG FIX: was using raw axios without the JWT token interceptor.
      // POST /chats is a protected endpoint that requires Authorization header.
      const response = await api.post("/chats", {
        title: chatTitle,
      });

      setThreadId(response.data.id);
      setChats((prev) => [response.data, ...prev]);
      setChatTitle("");
      setIsNewChat(false);
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  };

  return (
    <div className="container mt-5">
      {/* BOOTSTRAP MODAL */}
      {isNewChat && (
        <div>
          {/* Backdrop overlay that blocks background clicks */}
          <div className="modal-backdrop fade show"></div>

          {/* The Modal Box */}
          <div className="modal d-block fade show" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                {/* Modal Header */}
                <div className="modal-header">
                  <h5 className="modal-title">Create New Chat</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={handleCancel}
                    aria-label="Close"
                  ></button>
                </div>

                {/* Modal Body / Form */}
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    <p className="text-muted small">
                      Type a chat title below, or choose to cancel.
                    </p>
                    <div className="mb-3">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Project Launch"
                        value={chatTitle}
                        onChange={(e) => setChatTitle(e.target.value)}
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  {/* Modal Footer (Buttons) */}
                  <div className="modal-footer">
                    {/* Option to choose NOT to type a title */}
                    <button
                      type="button"
                      className="btn btn-light"
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    {/* Save option */}
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!chatTitle.trim()}
                    >
                      Create Chat
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
