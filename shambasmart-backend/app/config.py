"""Application configuration using Pydantic Settings."""

from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    # Required: Supabase configuration
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str

    # Optional: Supabase service role key for admin operations
    SUPABASE_SERVICE_ROLE_KEY: Optional[str] = None

    # Optional: External API keys (Phase 2+)
    OPENWEATHER_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None

    # Pinecone + Cohere for RAG pipeline (Phase 4)
    PINECONE_API_KEY: Optional[str] = None
    PINECONE_INDEX_NAME: str = "shamba-pay-1024"
    COHERE_API_KEY: Optional[str] = None

    # RAG LLM settings (Groq)
    RAG_MODEL: str = "llama-3.3-70b-versatile"
    RAG_MAX_TOKENS: int = 500
    RAG_TEMPERATURE: float = 0.7

    # Optional: Twilio credentials (Phase 2+)
    TWILIO_ACCOUNT_SID: Optional[str] = None
    TWILIO_AUTH_TOKEN: Optional[str] = None
    TWILIO_WHATSAPP_NUMBER: str = "whatsapp:+14155238886"  # Sandbox default

    # Environment settings
    ENVIRONMENT: str = "development"
    DEBUG: bool = True


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
