"""Request and response shapes for user endpoints."""
from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    """Data a visitor sends to register. There is deliberately no 'role' field."""

    email: EmailStr
    full_name: str
    password: str


class UserRead(BaseModel):
    """Data we send back. It has no password fields, so they can never leak."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str