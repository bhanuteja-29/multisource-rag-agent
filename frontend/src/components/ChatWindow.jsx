import ChatHeader from "./ChatHeader";
import DocumentBar from "./DocumentBar";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

export default function ChatWindow() {
  return (
    <div className="chat-window d-flex flex-column vh-100">

      <ChatHeader />

      <DocumentBar />

      <MessageList />

      <MessageInput />

    </div>
  );
}
