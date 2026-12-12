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

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


# Your editor may underline this line. That is fine: the value comes from the
# environment at runtime.
settings = Settings()  # type: ignore