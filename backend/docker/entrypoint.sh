#!/bin/sh
set -e

# Build the RAG knowledge base on first start (persisted in the chroma_db volume).
# The marker is only written after a successful ingestion, so a failed run is retried next start.
# Without OPENAI_API_KEY the app still runs, just without RAG context.
if [ -n "$OPENAI_API_KEY" ] && [ "$OPENAI_API_KEY" != "sk-..." ] && [ ! -f chroma_db/.ingested ]; then
    echo "Knowledge base not found, running ingestion..."
    if python scripts/ingest.py; then
        touch chroma_db/.ingested
    else
        echo "Ingestion failed, continuing without RAG context."
    fi
fi

exec "$@"
