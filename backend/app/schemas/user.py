"""Request and response shapes for user endpoints."""
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

# bcrypt only uses the first 72 BYTES of a password (not characters).
MAX_PASSWORD_BYTES = 72


class UserCreate(BaseModel):
    """Data a visitor sends to register. There is deliberately no 'role' field."""

    email: EmailStr
    full_name: str = Field(max_length=100)
    password: str = Field(min_length=8)

    @field_validator("email")
    @classmethod
    def lowercase_email(cls, value: str) -> str:
        """Store emails in lowercase so 'A@x.com' and 'a@x.com' are one account."""
        return value.lower()

    @field_validator("full_name")
    @classmethod
    def name_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name must not be blank")
        return value

    @field_validator("password")
    @classmethod
    def password_must_fit_bcrypt(cls, value: str) -> str:
        if len(value.encode("utf-8")) > MAX_PASSWORD_BYTES:
            raise ValueError("Password must be at most 72 bytes long")
        return value


class UserRead(BaseModel):
    """Data we send back. It has no password fields, so they can never leak."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str