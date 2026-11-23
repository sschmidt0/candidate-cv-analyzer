from pathlib import Path
from typing import Optional

from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma

from app.core.config import settings

_CHROMA_DIR = Path(__file__).parent.parent.parent / "chroma_db"

_vectorstore: Optional[Chroma] = None


def _get_embeddings() -> OpenAIEmbeddings:
    # Anthropic has no embeddings API, so the knowledge base is embedded with OpenAI.
    return OpenAIEmbeddings(
        model="text-embedding-3-small",
        api_key=settings.openai_api_key,
    )


def get_vectorstore() -> Chroma:
    global _vectorstore
    if _vectorstore is None:
        _vectorstore = Chroma(
            persist_directory=str(_CHROMA_DIR),
            embedding_function=_get_embeddings(),
        )
    return _vectorstore


def get_relevant_context(query: str, k: int = 4) -> str:
    """Search the knowledge base and return relevant chunks as a single string."""
    if not _CHROMA_DIR.exists() or not settings.openai_api_key:
        return ""
    try:
        vs = get_vectorstore()
        docs = vs.similarity_search(query, k=k)
        if not docs:
            return ""
        return "\n\n---\n\n".join(doc.page_content for doc in docs)
    except Exception:
        return ""


def get_relevant_context_with_sources(query: str, k: int = 4) -> str:
    """Search the knowledge base and return chunks with source attribution."""
    if not _CHROMA_DIR.exists() or not settings.openai_api_key:
        return ""
    try:
        vs = get_vectorstore()
        docs = vs.similarity_search(query, k=k)
        if not docs:
            return ""
        parts: list[str] = []
        for doc in docs:
            source = doc.metadata.get("source", "desconocido")
            parts.append(f"[Fuente: {source}]\n{doc.page_content}")
        return "\n\n---\n\n".join(parts)
    except Exception:
        return ""
