import { useState, useContext, useRef } from "react";
import api from "../services/api.js";
import { ChatContext } from "../ChatContext";

export default function MessageInput() {
  const fileInputRef = useRef(null);
  const [question, setQuestion] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [questionError, setQuestionError] = useState("");

  const {
    threadId,
    setThreadId,
    setChats,
    setIsNewChat,
    setMessages,
    isLoading,
    setIsLoading,
    isTyping,
    setIsTyping,
    setDocuments,
  } = useContext(ChatContext);

  // ── File Upload ─────────────────────────────────────────────────────────────
  // If no chat is selected, we auto-create one using the filename as the title,
  // then upload the file into it — zero extra clicks for the user.
  const uploadPdf = async () => {
    setFileError("");

    if (!file) {
      setFileError("Please select a PDF file.");
      return;
    }
    if (file.type !== "application/pdf") {
      setFileError("Only PDF files are allowed.");
      return;
    }

    try {
      setIsLoading(true);

      // ── Auto-create chat if none is active ────────────────────────────
      // Instead of blocking with "Please select a chat first",
      // we create one on the fly using the filename as the title.
      let activeChatId = threadId;

      if (!activeChatId) {
        const chatTitle = file.name.replace(/\.pdf$/i, "") || "New Chat";
        const chatResponse = await api.post("/chats", { title: chatTitle });

        activeChatId = chatResponse.data.id;

        // Update sidebar and set as active chat
        setThreadId(activeChatId);
        setChats((prev) => [chatResponse.data, ...prev]);
        setIsNewChat(false);
        setMessages([]);
        setDocuments([]);
      }

      // ── Upload the file ───────────────────────────────────────────────
      const formData = new FormData();
      formData.append("file", file);

      await api.post(`/chats/${activeChatId}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFile(null);
      setFileError("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Refresh the document bar so the newly uploaded file appears
      try {
        const docsResponse = await api.get(`/chats/${activeChatId}/documents`);
        setDocuments(docsResponse.data);
      } catch {
        // Non-critical: doc bar will refresh on next chat switch
      }
    } catch (err) {
      console.error("Failed to upload PDF:", err);
      setFileError("Failed to upload PDF.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Ask Question ────────────────────────────────────────────────────────────
  const askQuestion = async () => {
    setQuestionError("");

    if (!threadId) {
      setQuestionError("Please upload a document first.");
      return;
    }
    if (!question.trim()) {
      setQuestionError("Please enter a question.");
      return;
    }

    const userQuestion = question.trim();

    try {
      setIsLoading(true);

      // Optimistically append the user's message so it appears instantly
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userQuestion, id: `temp-user-${Date.now()}` },
      ]);
      setQuestion("");
      setIsTyping(true);

      const response = await api.post(`/chats/${threadId}/message`, {
        question: userQuestion,
      });

      // Replace the optimistic user message + append the assistant response
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "user", content: userQuestion },
        { role: "assistant", content: response.data.answer },
      ]);
    } catch (err) {
      console.error("Failed to send message:", err);
      setQuestionError("Failed to send message.");
    } finally {
      setIsTyping(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="border-top p-3">
      {/* PDF Upload */}
      <div className="mb-3">
        <div className="input-group">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className={`form-control ${fileError ? "is-invalid" : ""}`}
            onChange={(e) => {
              setFile(e.target.files[0]);
              setFileError("");
            }}
          />
          <button
            type="button"
            className="btn btn-outline-primary upload-btn"
            onClick={uploadPdf}
            disabled={isLoading}
          >
            {isLoading && !isTyping ? (
              <span className="spinner-border spinner-border-sm"></span>
            ) : (
              "Upload"
            )}
          </button>
        </div>
        {fileError && (
          <div className="text-danger small mt-1">{fileError}</div>
        )}
      </div>

      {/* Question Input */}
      <div>
        <div className="input-group">
          <input
            type="text"
            className={`form-control ${questionError ? "is-invalid" : ""}`}
            value={question}
            placeholder="Ask about your document..."
            onChange={(e) => {
              setQuestion(e.target.value);
              setQuestionError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isLoading) {
                e.preventDefault();
                askQuestion();
              }
            }}
          />
          <button
            type="button"
            className="btn btn-primary send-btn"
            onClick={askQuestion}
            disabled={isLoading || !question.trim()}
          >
            Send
          </button>
        </div>
        {questionError && (
          <div className="text-danger small mt-1">{questionError}</div>
        )}
      </div>
    </div>
  );
}
