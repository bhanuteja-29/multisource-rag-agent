from models.NewChat import NewChat
from models.Question import Question
from sqlalchemy.orm import Session
from fastapi import  HTTPException,UploadFile,File
from repositories.chat_repository import chat_repository
from models.User import User
from repositories.file_repository import file_repo

class ChatController:
    def new_chat(self,chatobj:NewChat,db: Session,user:User):
        return chat_repository.create_chat(db,chatobj.title,user.id)

    def list_chats(self,db: Session,user:User):
        return chat_repository.get_user_chats(db,user.id)

    def delete_chat(self, chat_id: str, db: Session, user: User):
        result = chat_repository.delete_chat(db, chat_id, user.id)
        if result is None:
            raise HTTPException(status_code=404, detail="Chat not found")
        return result

    def upload_file(self,chat_id:str,db: Session,user:User ,file: UploadFile = File(...)):
        return file_repo.upload_file(chat_id,db,user,file)

    def ask_question(self,chat_id:str,request:Question,db: Session,user:User ):
        return file_repo.ask_question(chat_id,request,db,user)

    def get_documents(self,chat_id:str,db: Session,user:User ):
        chat = chat_repository.get_chat(db,chat_id,user.id)
        if not chat:
            raise HTTPException(
                status_code=404,
                detail="Chat not found"
            )
        docs = chat_repository.get_documents(db,chat_id)
        return docs

    def get_messages(self,chat_id:str,db: Session,user:User):
        chat = chat_repository.get_chat(db,chat_id,user.id)
        if not chat:
            raise HTTPException(
                status_code=404,
                detail="Chat not found"
            )
        messages = chat_repository.get_messages(db,chat_id)
        return messages

    def rename_chat(self, chat_id: str, new_title: str, db: Session, user: User):
        """
        Rename a chat. Delegates ownership check to the repository.
        Raises 404 if the chat doesn't exist or belongs to a different user.
        """
        chat = chat_repository.rename_chat(
            db=db,
            chat_id=chat_id,
            user_id=user.id,
            new_title=new_title
        )
        if not chat:
            raise HTTPException(status_code=404, detail="Chat not found")
        return chat
    

chat_controller = ChatController()