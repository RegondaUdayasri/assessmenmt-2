"""Business logic for ticket bookings, seat additions, and cancellations."""
from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import BadRequestError, ForbiddenError, NotFoundError
from app.core.time import utc_now
from app.models.booking import STATUS_CANCELLED, STATUS_CONFIRMED, Booking
from app.models.event import Event
from app.models.user import User
from app.services.event_service import get_event_or_404


def book_tickets(db: Session, user: User, event_id: int, tickets: int) -> Booking:
    """Book tickets atomically so concurrent requests cannot oversell seats."""
    now = utc_now()
    event = get_event_or_404(db, event_id)
    if event.date_time <= now:
        raise BadRequestError("Cannot book tickets for an event that has already started.")

    # Atomic conditional UPDATE: only decrements seats if enough remain and the
    # event has not started. The database holds the write lock across this check,
    # preventing two simultaneous requests from claiming the same final seats.
    result = db.execute(
        update(Event)
        .where(
            Event.id == event_id,
            Event.available_seats >= tickets,
            Event.date_time > now,
        )
        .values(available_seats=Event.available_seats - tickets)
    )
    if result.rowcount == 0:
        db.rollback()
        raise BadRequestError("Not enough seats available for this event.")

    # Re-read the committed ticket price while holding the transaction lock.
    db.refresh(event)
    booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=tickets,
        total_price=event.ticket_price * tickets,
        status=STATUS_CONFIRMED,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    """Add seats to an event atomically (Admin only)."""
    result = db.execute(
        update(Event)
        .where(Event.id == event_id)
        .values(available_seats=Event.available_seats + seats)
    )
    if result.rowcount == 0:
        db.rollback()
        raise NotFoundError("Event not found.")
    db.commit()
    return get_event_or_404(db, event_id)


def list_user_bookings(db: Session, user_id: int) -> list[Booking]:
    """Return all bookings for a single user, newest first."""
    query = (
        select(Booking)
        .options(joinedload(Booking.event))
        .where(Booking.user_id == user_id)
        .order_by(Booking.booked_at.desc(), Booking.id.desc())
    )
    return list(db.scalars(query).all())


def cancel_booking(db: Session, user: User, booking_id: int) -> Booking:
    """Cancel a confirmed booking before event start and restore its seats."""
    booking = db.scalar(
        select(Booking)
        .options(joinedload(Booking.event))
        .where(Booking.id == booking_id)
    )
    if booking is None:
        raise NotFoundError("Booking not found.")
    if booking.user_id != user.id:
        raise ForbiddenError("You can only cancel your own bookings.")
    if booking.event.date_time <= utc_now():
        raise BadRequestError(
            "Cannot cancel a booking after the event has started."
        )

    # Atomic status flip ensures two simultaneous cancel calls cannot restore seats twice.
    result = db.execute(
        update(Booking)
        .where(Booking.id == booking_id, Booking.status == STATUS_CONFIRMED)
        .values(status=STATUS_CANCELLED)
    )
    if result.rowcount == 0:
        db.rollback()
        raise BadRequestError("Booking is already cancelled.")

    db.execute(
        update(Event)
        .where(Event.id == booking.event_id)
        .values(available_seats=Event.available_seats + booking.tickets)
    )
    db.commit()
    db.refresh(booking)
    return booking

