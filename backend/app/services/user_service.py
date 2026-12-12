"""Business logic for users."""
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError
from app.core.security import hash_password
from app.models.user import ROLE_USER, User
from app.schemas.user import UserCreate


def create_user(db: Session, data: UserCreate) -> User:
    """Create a normal user. Self-registration can never produce an admin."""
    user = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role=ROLE_USER,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        # The database's UNIQUE rule on email rejected the row. Undo the failed
        # transaction so the session stays usable, then report a clean error.
        db.rollback()
        raise ConflictError("An account with this email already exists.")
    db.refresh(user)
    return user
