from fastapi import APIRouter
from controller.chat_controller import chat_controller
from models.NewChat import NewChat
from fastapi import Depends
from sqlalchemy.orm import Session
from models.Question import Question
from fastapi import UploadFile,File
from database import get_db
from models.User import User
from auth.dependencies import get_current_user 
from schemas.ChatSchema import ChatRenameRequest

router = APIRouter(
    prefix="/chats",
    tags=["Chat Operations"]
)

@router.post('/')
def new_chat(chatobj:NewChat,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.new_chat(chatobj=chatobj,db=db,user=current_user)

@router.get('/')
def list_chats(db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.list_chats(db=db,user=current_user)

@router.delete('/{chat_id}')
def delete_chat(chat_id:str,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.delete_chat(chat_id=chat_id,db=db,user=current_user)

@router.patch('/{chat_id}')
def rename_chat(chat_id: str, request: ChatRenameRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Rename an existing chat.
    Uses PATCH (partial update) not PUT (full replacement).
    Only the title field is mutated; all other chat fields are unchanged.
    """
    return chat_controller.rename_chat(chat_id=chat_id, new_title=request.title, db=db, user=current_user)

@router.post('/{chat_id}/upload')
def upload_file(chat_id:str,file: UploadFile = File(...),db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.upload_file(chat_id=chat_id,file=file,db=db,user=current_user)

@router.post('/{chat_id}/message')
def ask_question(chat_id:str,request:Question,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.ask_question(chat_id=chat_id,db=db,request=request,user=current_user)

@router.get('/{chat_id}/documents')
def get_documents(chat_id:str,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.get_documents(chat_id=chat_id,db=db,user=current_user)

@router.get('/{chat_id}/messages')
def get_messages(chat_id:str,db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    return chat_controller.get_messages(chat_id=chat_id,db=db,user=current_user)
