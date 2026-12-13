"""Idempotent CLI script to seed an admin account and sample upcoming events."""
from datetime import datetime, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.time import utc_now
from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.models.booking import Booking
from app.models.event import Event
from app.schemas.user import UserCreate
from app.services.user_service import create_admin


def _event_time(days_from_now: int, hour: int) -> datetime:
    now = utc_now()
    event_date = now.date() + timedelta(days=days_from_now)
    return now.replace(
        year=event_date.year,
        month=event_date.month,
        day=event_date.day,
        hour=hour,
        minute=0,
        second=0,
        microsecond=0,
    )


def _seed_demo_data(db: Session) -> None:
    """Create the demo administrator and add only events that do not exist."""
    admin = create_admin(
        db,
        UserCreate(
            email="admin@stagepass.dev",
            full_name="StagePass Admin",
            password="AdminPass123!",
        ),
    )

    sample_events = [
        (
            "NEON-001",
            "Neon Nights: Electronic Music Festival",
            "Prism Arena, HITEC City",
            "festivals",
            4,
            20,
            "1499.00",
            1200,
        ),
        (
            "MASQ-002",
            "Midnight Masquerade: Themed Party",
            "The Moonshine Project, Jubilee Hills",
            "nightlife",
            7,
            21,
            "1199.00",
            180,
        ),
        (
            "BOLLY-003",
            "Bollywood Beats: Live DJ Night",
            "Heart Cup Coffee, Gachibowli",
            "dj nights",
            9,
            20,
            "799.00",
            8,
        ),
        (
            "SUNSET-004",
            "Sunset Rooftop Sessions",
            "SkyHy Rooftop, Madhapur",
            "concerts",
            12,
            18,
            "999.00",
            140,
        ),
        (
            "INDIE-005",
            "The Indie Soundwave Festival",
            "People's Plaza, Necklace Road",
            "festivals",
            16,
            17,
            "1899.00",
            950,
        ),
        (
            "RETRO-006",
            "Retro Rewind: 90s Music Night",
            "10 Downing Street, Begumpet",
            "nightlife",
            19,
            20,
            "699.00",
            0,
        ),
        (
            "COMEDY-007",
            "Comedy After Dark",
            "The Comedy Theatre, Banjara Hills",
            "comedy",
            23,
            19,
            "599.00",
            95,
        ),
        (
            "SPLASH-008",
            "Summer Splash Pool Party",
            "Leonia Resort, Shamirpet",
            "nightlife",
            27,
            15,
            "1599.00",
            240,
        ),
        (
            "TECHNO-009",
            "Techno Warehouse Experience",
            "Warehouse 40, Kukatpally",
            "dj nights",
            31,
            21,
            "1299.00",
            6,
        ),
        (
            "ACOUSTIC-010",
            "Acoustic Under the Stars",
            "Taramati Baradari, Ibrahim Bagh",
            "concerts",
            35,
            18,
            "899.00",
            110,
        ),
        (
            "CARNIVAL-011",
            "Street Food & Music Carnival",
            "Jalavihar, Necklace Road",
            "festivals",
            40,
            16,
            "499.00",
            700,
        ),
        (
            "CREATE-012",
            "Creative Minds Workshop",
            "T-Hub, Raidurg",
            "workshops",
            45,
            10,
            "1499.00",
            60,
        ),
        (
            "CITY-013",
            "City Lights Music Carnival",
            "GMR Arena, Shamshabad",
            "festivals",
            51,
            18,
            "2499.00",
            1600,
        ),
        (
            "BAND-014",
            "Live Band Friday",
            "Hard Rock Cafe, Hitech City",
            "concerts",
            58,
            20,
            "1099.00",
            75,
        ),
        (
            "STARTUP-015",
            "Startup & Innovation Summit",
            "Hyderabad International Convention Centre",
            "conferences",
            65,
            9,
            "2999.00",
            320,
        ),
    ]

    added = 0
    for code, name, venue, category, days, hour, price, seats in sample_events:
        exists = db.scalar(select(Event).where(Event.event_code == code))
        if exists is None:
            db.add(
                Event(
                    event_code=code,
                    name=name,
                    venue=venue,
                    category=category,
                    date_time=_event_time(days, hour),
                    ticket_price=Decimal(price),
                    available_seats=seats,
                )
            )
            added += 1

    db.commit()
    print(f"Demo seed complete: admin={admin.email}, new_events_added={added}")


def seed_demo_data(db: Session | None = None) -> None:
    """Create database tables, default admin user, and sample upcoming events."""
    Base.metadata.create_all(bind=engine)
    if db is not None:
        _seed_demo_data(db)
        return

    with SessionLocal() as session:
        _seed_demo_data(session)


if __name__ == "__main__":
    seed_demo_data()
