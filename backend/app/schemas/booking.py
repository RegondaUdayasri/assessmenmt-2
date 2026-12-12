"""Request and response schemas for ticket bookings."""
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StrictInt

from app.schemas.event import EventRead


class BookingCreate(BaseModel):
    """Payload to book one or more whole-number tickets."""

    tickets: StrictInt = Field(ge=1)


class AddSeatsRequest(BaseModel):
    """Payload for admins to add seats to an event."""

    seats: StrictInt = Field(ge=1)


class BookingRead(BaseModel):
    """Booking summary returned after creating or cancelling a booking."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str


class BookingWithEventRead(BookingRead):
    """Booking plus nested event details for the My Bookings view."""

    event: EventRead

