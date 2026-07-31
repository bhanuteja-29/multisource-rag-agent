import os
from rag.vectorstore import create_vectorstore,load_vectorstore

def create_or_load_vectorstore(chunks,embeddings,ids,chroma_path):
    if not os.path.exists(chroma_path):

        create_vectorstore(
            chunks=chunks,
            embeddings=embeddings,
            persist_directory=chroma_path,
            ids=ids
        )

    else:

        vectorstore = load_vectorstore(
            embeddings=embeddings,
            persist_directory=chroma_path
        )

        vectorstore.add_documents(
            chunks,
            ids=ids
        )