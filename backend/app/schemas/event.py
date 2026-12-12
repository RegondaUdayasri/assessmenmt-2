"""Request and response schemas for event endpoints."""
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.time import to_naive_utc


def _require_non_blank(value: str, field_name: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_name} must not be blank")
    return cleaned


class EventBase(BaseModel):
    event_code: str = Field(max_length=50)
    name: str = Field(max_length=150)
    venue: str = Field(max_length=150)
    category: str = Field(max_length=50)
    date_time: datetime
    ticket_price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    available_seats: int = Field(ge=0)

    @field_validator("event_code")
    @classmethod
    def validate_event_code(cls, value: str) -> str:
        return _require_non_blank(value, "Event code")

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _require_non_blank(value, "Event name")

    @field_validator("venue")
    @classmethod
    def validate_venue(cls, value: str) -> str:
        return _require_non_blank(value, "Venue")

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return _require_non_blank(value, "Category")

    @field_validator("date_time")
    @classmethod
    def normalize_date_time(cls, value: datetime) -> datetime:
        return to_naive_utc(value)


class EventCreate(EventBase):
    """Payload to create a new event."""


class EventUpdate(EventBase):
    """Payload to update an existing event."""


class EventRead(BaseModel):
    """Public event representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: float
    available_seats: int

