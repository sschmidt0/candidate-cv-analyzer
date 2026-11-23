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


settings = Settings()
