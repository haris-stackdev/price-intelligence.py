from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "Competitor Price Intelligence Platform"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    VERSION: str = "1.0.0"

    DATABASE_URL: str = "sqlite+aiosqlite:///./price_intelligence.db"

    REQUEST_TIMEOUT: float = 15.0
    SCRAPER_DELAY: float = 1.0

    # Optional Official API keys for Google Shopping / SerpApi
    SERPAPI_API_KEY: Optional[str] = None
    SCRAPERAPI_KEY: Optional[str] = None
    GOOGLE_SHOPPING_KEY: Optional[str] = None

    SECRET_KEY: str = "dev-secret-key-change-in-production-123456789"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
