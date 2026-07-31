from langchain_chroma import Chroma

def create_vectorstore(chunks,embeddings,persist_directory,ids):
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory= persist_directory,
        ids = ids
    )
    return vectorstore

def load_vectorstore(embeddings,persist_directory):
    return Chroma(
        persist_directory=persist_directory,
        embedding_function=embeddings
    )
