"""Request and response shapes for logging in."""
from pydantic import BaseModel, EmailStr, field_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def lowercase_email(cls, value: str) -> str:
        """Emails are stored in lowercase, so compare in lowercase too."""
        return value.lower()


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"