"""UTC datetime helpers shared across models, schemas, and services."""
from datetime import datetime, timezone


def utc_now() -> datetime:
    """Return current UTC time without tzinfo so comparisons match SQLite values."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def to_naive_utc(dt: datetime) -> datetime:
    """Convert a timezone-aware datetime to naive UTC; leave naive datetimes as-is."""
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt

