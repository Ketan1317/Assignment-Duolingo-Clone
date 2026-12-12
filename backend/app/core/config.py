import ipaddress
from urllib.parse import urlsplit

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.core.constants import HEART_REGEN_MINUTES, SPEECH_DAILY_TRANSCRIPTIONS_LIMIT


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    app_name: str = "Duolingo Clone API"
    environment: str = "development"
    database_url: str = "sqlite:///./duolingo.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001,http://localhost:3005,http://127.0.0.1:3005"
    auto_seed: bool = True
    speech_learner_daily_limit: int = Field(default=20, gt=0)
    heart_regen_minutes: int = Field(default=HEART_REGEN_MINUTES, gt=0)
    speech_daily_transcription_limit: int = Field(default=SPEECH_DAILY_TRANSCRIPTIONS_LIMIT, gt=0)
    deepgram_api_key: str | None = Field(default=None, repr=False)
    deepgram_model: str = "nova-2"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("database_url")
    @classmethod
    def require_sqlite_database(cls, value: str) -> str:
        if not value.startswith("sqlite:"):
            raise ValueError("DATABASE_URL must use SQLite for this application.")
        return value

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, value: str) -> str:
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        for origin in origins:
            parsed = urlsplit(origin)
            if (
                origin == "*"
                or parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.path not in {"", "/"}
                or parsed.query
                or parsed.fragment
            ):
                raise ValueError("CORS_ORIGINS must contain only explicit HTTP(S) origins.")
            try:
                port = parsed.port
            except ValueError as exc:
                raise ValueError("CORS_ORIGINS contains an invalid port.") from exc
            if port == 0:
                raise ValueError("CORS_ORIGINS contains an invalid port.")
        return ",".join(origins)

    @model_validator(mode="after")
    def require_explicit_production_origins(self) -> "Settings":
        if self.environment.lower() == "production":
            origins = self.cors_origins_list
            if not origins:
                raise ValueError("CORS_ORIGINS must be configured for production.")
            for origin in origins:
                parsed = urlsplit(origin)
                hostname = (parsed.hostname or "").rstrip(".").lower()
                try:
                    address = ipaddress.ip_address(hostname)
                except ValueError:
                    address = None
                is_local_name = (
                    hostname == "localhost"
                    or hostname.endswith((".localhost", ".local", ".internal", ".test"))
                    or "." not in hostname
                )
                if (
                    parsed.scheme != "https"
                    or is_local_name
                    or (address is not None and not address.is_global)
                ):
                    raise ValueError("Production CORS origins must be public HTTPS origins.")
        return self

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
