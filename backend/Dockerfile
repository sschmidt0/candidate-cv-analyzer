FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

# Install dependencies first so code changes don't invalidate this layer
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY app ./app
COPY scripts ./scripts
COPY knowledge-base ./knowledge-base
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# HOST=:: makes uvicorn listen on IPv6 only, for Railway environments whose private network is IPv6-only.
EXPOSE 8000
ENTRYPOINT ["/entrypoint.sh"]
CMD ["sh", "-c", "exec fastapi run app/main.py --host ${HOST:-0.0.0.0} --port 8000"]
