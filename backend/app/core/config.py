from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_ENV_FILE = Path(__file__).parent.parent.parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(_ENV_FILE), extra="ignore")

    anthropic_api_key: str = ""
    anthropic_model: str = "claude-sonnet-5-5"
    # Only used for RAG embeddings: Anthropic has no embeddings API.
    # Without it, the candidate analysis still works, just without knowledge-base context.
    openai_api_key: str = ""
    allowed_origins: list[str] = ["http://localhost:5173"]
    # Shared password for /api/candidate/*. Empty disables the check (local dev only).
    access_code: str = ""
    # Rolling one-hour token budgets. Each request reserves its worst case up front.
    hourly_token_budget_per_client: int = 300_000
    hourly_token_budget_global: int = 1_500_000


settings = Settings()
