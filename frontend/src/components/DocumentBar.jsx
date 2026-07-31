import api from "../services/api.js";
import { useState, useEffect, useContext } from "react";
import { ChatContext } from "../ChatContext.jsx";

export default function DocumentBar() {
  const { threadId, documents, setDocuments } = useContext(ChatContext);

  useEffect(() => {
    if (!threadId) return;
    async function get_documents() {
      try {
        // BUG FIX: was using raw axios without the JWT token interceptor.
        // BUG FIX: `documents` was in the dependency array, causing an infinite
        // loop: fetch → setDocuments → documents changes → fetch again → forever.
        // The only correct dependency here is threadId.
        const response = await api.get(`/chats/${threadId}/documents`);
        setDocuments(response.data);
      } catch (err) {
        console.error("Failed to load documents:", err);
      }
    }
    get_documents();
  }, [threadId]); // Only re-run when the active chat changes

  return (
    <div className="p-2 border-bottom">
      {documents.length === 0 && (
        <h6 className="ms-2">No documents uploaded</h6>
      )}

      {documents.map((doc) => (
        <span key={doc.id} className="badge me-2">
          📄 {doc.filename}
        </span>
      ))}
    </div>
  );
}
