from datetime import timedelta
from decimal import Decimal

from sqlalchemy import func, select

from app.core.time import utc_now
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app import seed_demo


def test_demo_seed_adds_fifteen_future_events_with_varied_availability(
    db_session, db_engine, monkeypatch
):
    monkeypatch.setattr(seed_demo, "engine", db_engine)

    seed_demo.seed_demo_data(db_session)

    events = db_session.scalars(select(Event)).all()
    assert len(events) == 15
    assert len({event.event_code for event in events}) == 15
    assert all(event.date_time > utc_now() for event in events)
    assert any(event.available_seats == 0 for event in events)
    assert sum(event.available_seats < 10 for event in events) >= 2
    assert len({event.ticket_price for event in events}) > 5
    assert db_session.scalar(select(func.count(User.id))) == 1


def test_demo_seed_is_idempotent_and_preserves_existing_events_and_bookings(
    db_session, db_engine, monkeypatch
):
    monkeypatch.setattr(seed_demo, "engine", db_engine)
    existing = Event(
        event_code="NEON-001",
        name="Existing custom listing",
        venue="Existing venue",
        category="custom",
        date_time=utc_now() + timedelta(days=3),
        ticket_price=Decimal("25.00"),
        available_seats=19,
    )
    user = User(
        email="seed-owner@example.com",
        full_name="Seed Owner",
        password_hash="already-hashed",
    )
    db_session.add_all([existing, user])
    db_session.commit()
    booking = Booking(
        user_id=user.id,
        event_id=existing.id,
        tickets=2,
        total_price=Decimal("50.00"),
    )
    db_session.add(booking)
    db_session.commit()

    seed_demo.seed_demo_data(db_session)
    seed_demo.seed_demo_data(db_session)

    db_session.refresh(existing)
    db_session.refresh(booking)
    assert db_session.scalar(select(func.count(Event.id))) == 15
    assert existing.name == "Existing custom listing"
    assert existing.available_seats == 19
    assert booking.status == "confirmed"
    assert booking.tickets == 2
