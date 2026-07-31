from langchain_classic.retrievers import ContextualCompressionRetriever
from langchain_classic.retrievers.document_compressors import CrossEncoderReranker
from langchain_community.cross_encoders import HuggingFaceCrossEncoder

cross_encoder = HuggingFaceCrossEncoder(
        model_name="cross-encoder/ms-marco-MiniLM-L-6-v2"
    )

reranker = CrossEncoderReranker(
        model=cross_encoder,
        top_n=5
)


def get_retriever(vectorstore):

    vector_retriever = vectorstore.as_retriever(
        search_kwargs={"k": 20}
    )

    return ContextualCompressionRetriever(
        base_retriever=vector_retriever,
        base_compressor=reranker
    )