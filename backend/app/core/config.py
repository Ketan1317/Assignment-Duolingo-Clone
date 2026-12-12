from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.core.constants import HEART_REGEN_MINUTES


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    app_name: str = "Duolingo Clone API"
    environment: str = "development"
    database_url: str = "sqlite:///./duolingo.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001,http://localhost:3005,http://127.0.0.1:3005"
    auto_seed: bool = True
    heart_regen_minutes: int = Field(default=HEART_REGEN_MINUTES, gt=0)
    deepgram_api_key: str | None = Field(default=None, repr=False)
    deepgram_model: str = "nova-2"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
