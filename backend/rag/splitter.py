from langchain_text_splitters import RecursiveCharacterTextSplitter

def split_docs(documents):
    splitter =  RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap = 250
    )
    chunks = splitter.split_documents(documents)
    return chunks