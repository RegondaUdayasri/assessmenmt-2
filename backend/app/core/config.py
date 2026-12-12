"""Application settings, read from environment variables or a .env file."""
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Location of the SQLite database file. Override with DATABASE_URL in .env.
    database_url: str = "sqlite:///./event_booking.db"

    # Secret used to sign login tokens. It has NO default on purpose: the app
    # refuses to start without a real value from the environment or .env file.
    jwt_secret_key: str = Field(min_length=32)
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


# Your editor may underline this line. That is fine: the value comes from the
# environment at runtime.
settings = Settings()  # type: ignore