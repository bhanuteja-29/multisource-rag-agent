import os
import shutil
from sqlalchemy.orm import Session
from models.User import User
from models.Chat import Chat
from models.Message import Message
from models.Document import Document


class UserRepository:

    # -------------------------
    # CREATE USER
    # -------------------------
    def create_user(self, db: Session, username: str, name: str, email: str, hashed_password: str):

        user = User(
            username=username,
            name=name,
            email=email,
            password=hashed_password
        )

        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    # -------------------------
    # GETTERS
    # -------------------------
    def get_by_email(self, db: Session, email: str):
        return db.query(User).filter(User.email == email).first()

    def get_by_username(self, db: Session, username: str):
        return db.query(User).filter(User.username == username).first()

    def get_by_id(self, db: Session, user_id: str):
        return db.query(User).filter(User.id == user_id).first()

    # -------------------------
    # DELETE USER (FULL CASCADE)
    # -------------------------
    def delete_user(self, db: Session, user: User):

        chats = db.query(Chat).filter(Chat.user_id == user.id).all()

        for chat in chats:
            self._delete_chat_files(chat.id)
            db.query(Message).filter(Message.chat_id == chat.id).delete()
            db.query(Document).filter(Document.chat_id == chat.id).delete()
            db.delete(chat)

        db.delete(user)
        db.commit()

    # -------------------------
    # FILE CLEANUP
    # -------------------------
    def _delete_chat_files(self, chat_id: str):

        chroma_path = f"storage/chroma/{chat_id}"
        upload_path = f"storage/uploads/{chat_id}"

        if os.path.exists(chroma_path):
            shutil.rmtree(chroma_path)

        if os.path.exists(upload_path):
            shutil.rmtree(upload_path)

user_repo = UserRepository()