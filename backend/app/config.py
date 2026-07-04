from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    All configuration lives here and is read from environment variables / .env.
    No absolute paths, no hardcoded secrets - this is portable across machines.
    """

    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"
    qdrant_path: str = "./data/qdrant"
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
