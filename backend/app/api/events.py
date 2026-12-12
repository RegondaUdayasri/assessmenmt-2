"""Event management endpoints (protected by JWT; write actions require Admin)."""
from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin
from app.database.session import get_db
from app.models.user import User
from app.schemas.event import EventCreate, EventRead, EventUpdate
from app.services import event_service

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventRead, status_code=status.HTTP_201_CREATED)
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Create a new event (Admin only)."""
    return event_service.create_event(db, data)


@router.get("", response_model=list[EventRead])
def list_events(
    include_past: bool = False,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """List upcoming events (or all events if include_past=true)."""
    return event_service.list_events(db, include_past=include_past)


# Registered before /{event_id} so '/api/events/search' is never parsed as an ID.
@router.get("/search", response_model=list[EventRead])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Search upcoming events by name, venue, category, date range, and/or price range."""
    return event_service.search_events(
        db,
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )


@router.get("/{event_id}", response_model=EventRead)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Fetch details for a single event."""
    return event_service.get_event_or_404(db, event_id)


@router.put("/{event_id}", response_model=EventRead)
def update_event(
    event_id: int,
    data: EventUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Update an event's details (Admin only)."""
    return event_service.update_event(db, event_id, data)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Delete an event (Admin only)."""
    event_service.delete_event(db, event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

