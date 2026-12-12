"""Business logic for managing and searching events."""
from datetime import datetime
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.core.time import to_naive_utc, utc_now
from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate


def get_event_or_404(db: Session, event_id: int) -> Event:
    """Return an event by ID or raise 404 NotFoundError."""
    event = db.get(Event, event_id)
    if event is None:
        raise NotFoundError("Event not found.")
    return event


def create_event(db: Session, data: EventCreate) -> Event:
    """Create a new event, rejecting duplicate event codes with 409 Conflict."""
    event = Event(**data.model_dump())
    db.add(event)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError("An event with this event code already exists.")
    db.refresh(event)
    return event


def list_events(db: Session, *, include_past: bool = False) -> list[Event]:
    """Return upcoming events (or all events when include_past=True) sorted by date."""
    query = select(Event)
    if not include_past:
        query = query.where(Event.date_time > utc_now())
    return list(db.scalars(query.order_by(Event.date_time.asc())).all())


def search_events(
    db: Session,
    *,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
) -> list[Event]:
    """Search upcoming events using optional name, venue, category, date, and price filters."""
    query = select(Event).where(Event.date_time > utc_now())

    if name:
        query = query.where(Event.name.ilike(f"%{name.strip()}%"))
    if venue:
        query = query.where(Event.venue.ilike(f"%{venue.strip()}%"))
    if category:
        query = query.where(Event.category.ilike(f"%{category.strip()}%"))
    if start_date is not None:
        query = query.where(Event.date_time >= to_naive_utc(start_date))
    if end_date is not None:
        query = query.where(Event.date_time <= to_naive_utc(end_date))
    if min_price is not None:
        query = query.where(Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.where(Event.ticket_price <= max_price)

    return list(db.scalars(query.order_by(Event.date_time.asc())).all())


def update_event(db: Session, event_id: int, data: EventUpdate) -> Event:
    """Update an existing event, preventing event_code collisions with other events."""
    event = get_event_or_404(db, event_id)
    for field, value in data.model_dump().items():
        setattr(event, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError("An event with this event code already exists.")
    db.refresh(event)
    return event


def delete_event(db: Session, event_id: int) -> None:
    """Delete an event or raise 404 if it does not exist."""
    event = get_event_or_404(db, event_id)
    db.delete(event)
    db.commit()

