"""Importing the models here makes sure SQLAlchemy knows about every table."""
from app.models.booking import Booking  # noqa: F401
from app.models.event import Event  # noqa: F401
from app.models.user import User  # noqa: F401