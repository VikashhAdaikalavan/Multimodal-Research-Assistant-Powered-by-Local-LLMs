from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings

from runtime_config import EMBEDDING_DIR


def create_chunks(documents):
    # Split locally without fetching a tokenizer on the first indexing run.
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,   # ~200 tokens worth of characters
        chunk_overlap=200
    )
    chunked_documents = splitter.split_documents(documents)
    return chunked_documents


class EmbeddingModel:
    def __init__(self):
        self.embedding_model = None

    def load_model(self):
        self.embedding_model = HuggingFaceEmbeddings(
            model_name=str(EMBEDDING_DIR),
            model_kwargs={"local_files_only": True}
        )

    def get_embedding_model(self):
        return self.embedding_model

def create_embeddings(chunks, embedding_model):
    chunk_texts = []
    for chunk in chunks:
        chunk_texts.append(chunk.page_content)
    embeddings = embedding_model.embed_documents(chunk_texts)
    return embeddings
