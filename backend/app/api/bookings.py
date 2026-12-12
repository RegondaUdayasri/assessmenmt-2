"""Booking, seat-addition, and cancellation endpoints."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin
from app.database.session import get_db
from app.models.user import User
from app.schemas.booking import (
    AddSeatsRequest,
    BookingCreate,
    BookingRead,
    BookingWithEventRead,
)
from app.schemas.event import EventRead
from app.services import booking_service

router = APIRouter(prefix="/api", tags=["bookings"])


@router.post(
    "/events/{event_id}/book",
    response_model=BookingRead,
    status_code=status.HTTP_201_CREATED,
)
def book_event_tickets(
    event_id: int,
    data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Book one or more tickets for an upcoming event."""
    return booking_service.book_tickets(db, current_user, event_id, data.tickets)


@router.post("/events/{event_id}/add-seats", response_model=EventRead)
def add_event_seats(
    event_id: int,
    data: AddSeatsRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Increase available seats for an event (Admin only)."""
    return booking_service.add_seats(db, event_id, data.seats)


@router.get("/bookings/me", response_model=list[BookingWithEventRead])
def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return the logged-in user's booking history."""
    return booking_service.list_user_bookings(db, current_user.id)


@router.post("/bookings/{booking_id}/cancel", response_model=BookingRead)
def cancel_my_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel one of the logged-in user's confirmed bookings before the event starts."""
    return booking_service.cancel_booking(db, current_user, booking_id)

