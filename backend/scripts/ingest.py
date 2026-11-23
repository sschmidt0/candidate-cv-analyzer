"""
Ingestion script — run once to embed knowledge-base/*.md into Chroma.

Usage (from the backend/ folder):
    python scripts/ingest.py
"""
import shutil
import sys
from pathlib import Path

# Ensure project root is on the path so app.core.config can be imported
sys.path.insert(0, str(Path(__file__).parent.parent))

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import settings

KNOWLEDGE_BASE_DIR = Path(__file__).parent.parent / "knowledge-base"
CHROMA_DIR = Path(__file__).parent.parent / "chroma_db"


def _parse_frontmatter(text: str) -> tuple[dict, str]:
    """Extract YAML frontmatter metadata and return (metadata, body)."""
    metadata: dict = {}
    if not text.startswith("---"):
        return metadata, text
    end = text.find("---", 3)
    if end == -1:
        return metadata, text
    frontmatter = text[3:end].strip()
    for line in frontmatter.splitlines():
        if ":" in line:
            key, _, value = line.partition(":")
            metadata[key.strip()] = value.strip()
    body = text[end + 3:].strip()
    return metadata, body


def load_documents() -> list[Document]:
    docs: list[Document] = []
    for md_file in sorted(KNOWLEDGE_BASE_DIR.glob("*.md")):
        raw = md_file.read_text(encoding="utf-8")
        metadata, body = _parse_frontmatter(raw)
        metadata["source"] = md_file.name
        docs.append(Document(page_content=body, metadata=metadata))
    return docs


def ingest() -> None:
    print(f"Loading .md files from {KNOWLEDGE_BASE_DIR} ...")
    docs = load_documents()
    print(f"  {len(docs)} files loaded")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100,
        separators=["\n## ", "\n### ", "\n\n", "\n", " "],
    )
    chunks = splitter.split_documents(docs)
    print(f"  Split into {len(chunks)} chunks")

    if CHROMA_DIR.exists():
        print(f"  Removing existing vector store at {CHROMA_DIR}")
        # Clear the contents, not the folder itself: in Docker it is a mounted volume
        for entry in CHROMA_DIR.iterdir():
            if entry.is_dir():
                shutil.rmtree(entry)
            else:
                entry.unlink()

    print("Embedding and storing in Chroma (this may take a moment)...")
    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small",
        api_key=settings.openai_api_key,
    )
    Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=str(CHROMA_DIR),
    )
    print(f"Done! {len(chunks)} chunks stored in {CHROMA_DIR}")


if __name__ == "__main__":
    ingest()
