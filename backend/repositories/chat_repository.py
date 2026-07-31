import os
import shutil
from sqlalchemy.orm import Session
from datetime import datetime,UTC
from models.Chat import Chat
from models.Message import Message
from models.Document import Document


class ChatRepository:

    def create_chat(self, db: Session, title: str, user_id: str):

        chat = Chat(
            title=title,
            user_id=user_id
        )

        db.add(chat)
        db.commit()
        db.refresh(chat)
        return chat


    def get_chat(self, db: Session, chat_id: str, user_id: str):

        return (
            db.query(Chat)
            .filter(
                Chat.id == chat_id,
                Chat.user_id == user_id
            )
            .first()
        )


    def get_user_chats(self, db: Session, user_id: str):

        return (
            db.query(Chat)
            .filter(Chat.user_id == user_id)
            .order_by(Chat.updated_at.desc())
            .all()
        )


    def delete_chat(self, db: Session, chat_id: str, user_id: str):

        # 1. Verify the chat exists and belongs to this user (fail fast)
        chat = self.get_chat(db, chat_id, user_id)
        if not chat:
            return None

        # 2. Remove ChromaDB vector store for this chat
        chroma_path = f"storage/chroma/{chat_id}"
        if os.path.exists(chroma_path):
            shutil.rmtree(chroma_path)

        # 3. Remove uploaded files for this chat
        upload_path = f"storage/uploads/{chat_id}"
        if os.path.exists(upload_path):
            shutil.rmtree(upload_path)

        # 4. Delete the chat — SQLAlchemy's cascade="all, delete-orphan"
        #    on the Chat model automatically deletes all related Messages
        #    and Documents. No manual bulk deletes needed.
        #
        #    Previously, manual db.query(Message).delete() ran before
        #    db.delete(chat), so the ORM cascade tried to re-delete
        #    already-gone rows → StaleDataError.
        db.delete(chat)
        db.commit()
        return {"message": "Chat deleted successfully"}


    def add_message(self, db: Session, chat_id: str, role: str, content: str):

        message = Message(
            chat_id=chat_id,
            role=role,
            content=content
        )
        db.add(message)

        # BUG FIX: self.get_chat() was called with zero arguments, causing
        # TypeError on every Q&A request. We need only chat_id here because
        # ownership was already validated in the controller before this call.
        # Also fixed: updated_at (not created_at) should be bumped on new messages.
        chat = db.query(Chat).filter(Chat.id == chat_id).first()
        if chat:
            chat.updated_at = datetime.now(UTC)

        db.commit()
        db.refresh(message)
        return message

    def rename_chat(self, db: Session, chat_id: str, user_id: str, new_title: str):
        """
        Rename a chat title. Only the owner can rename their own chat.
        Returns the updated Chat object, or None if the chat is not found.

        Why check user_id here too?
        get_chat() already filters by both chat_id AND user_id, so a user
        cannot rename another user's chat even if they know the UUID.
        """
        chat = self.get_chat(db, chat_id, user_id)
        if not chat:
            return None

        chat.title = new_title
        chat.updated_at = datetime.now(UTC)
        db.commit()
        db.refresh(chat)
        return chat

    def get_messages(self, db: Session, chat_id: str):

        return (
            db.query(Message)
            .filter(Message.chat_id == chat_id)
            .order_by(Message.created_at.asc())
            .all()
        )

    def add_document(self, db: Session, chat_id: str, filename: str):

        doc = Document(
            chat_id=chat_id,
            filename=filename
        )

        db.add(doc)
        db.commit()
        db.refresh(doc)
        return doc

    def get_documents(self, db: Session, chat_id: str):

        return (
            db.query(Document)
            .filter(Document.chat_id == chat_id)
            .all()
        )
    
chat_repository = ChatRepository()