"""Application settings, read from environment variables or a .env file."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Location of the SQLite database file. Override with DATABASE_URL in .env.
    database_url: str = "sqlite:///./event_booking.db"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()