import os
from rag.loader import load_pdf
from rag.splitter import split_docs
from rag.embeddings import get_embeddings
from utils.vectorstore_util import create_or_load_vectorstore
from utils.metadata import add_metadata
from utils.save_files import save_files
from rag.vectorstore import load_vectorstore
from rag.retriever import get_retriever
from rag.llm import get_llm
from utils.add_source import add_source
from utils.prompt import give_prompt
from models.NewChat import NewChat
from models.Question import Question
from sqlalchemy.orm import Session
from fastapi import  HTTPException,UploadFile,File
from repositories.chat_repository import chat_repository
from models.User import User

embeddings = get_embeddings()
llm = get_llm()

class FileRepository:
    def upload_file(self,chat_id:str,db: Session,user:User ,file: UploadFile = File(...)):
        
        chat = chat_repository.get_chat(db,chat_id=chat_id,user_id=user.id)
        if not chat:
            raise HTTPException(
                status_code=404,
                detail="Chat not found"
        )
        file_path = save_files(file,chat_id)
        documents = load_pdf(file_path)
        add_metadata(file,chat_id,documents)
        chunks = split_docs(documents)
        ids = [f'{file.filename}_{i}' for i in range(len(chunks))]
        chroma_path = f'storage/chroma/{chat_id}'
        create_or_load_vectorstore(chunks,embeddings,ids,chroma_path)

        document = chat_repository.add_document(db,chat_id=chat_id,filename=file.filename)

        return {
            "message": "File uploaded successfully",
            "file": file.filename,
            "chunks": len(chunks)
        }
    def ask_question(self,chat_id:str,request:Question,db: Session,user:User ):

        chat = chat_repository.get_chat(db,chat_id=chat_id,user_id=user.id)

        if not chat:
            raise HTTPException(
                status_code=404,
                detail="Chat not found"
        )

        chroma_path = f'storage/chroma/{chat_id}'
        if not os.path.exists(chroma_path):
            raise HTTPException(
                    status_code=404,
                    detail="No documents uploaded"
            )
        vectorstore = load_vectorstore(
            embeddings=embeddings,
            persist_directory=chroma_path
        )
        retriever = get_retriever(vectorstore)
        docs = retriever.invoke(request.question)

        context = "\n\n".join(
            [
                doc.page_content
                for doc in docs
            ]
        )

        prompt = give_prompt(context,request.question)
        response = llm.invoke(prompt)
        message1 = chat_repository.add_message(db=db,chat_id=chat_id,role='user',content=request.question)
        message2 = chat_repository.add_message(db=db,chat_id=chat_id,role='assistant',content=response.content)

        sources = add_source(docs)

        return {
            "answer": response.content,
            "sources": sources
        }
    
file_repo = FileRepository()