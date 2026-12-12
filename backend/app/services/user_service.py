"""Business logic for users."""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError
from app.core.security import hash_password
from app.models.user import ROLE_ADMIN, ROLE_USER, User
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


def create_admin(db: Session, data: UserCreate) -> User:
    """Create an admin account, or promote an existing user without altering their password."""
    existing = db.scalar(select(User).where(User.email == data.email))
    if existing is not None:
        if existing.role != ROLE_ADMIN:
            existing.role = ROLE_ADMIN
            db.commit()
            db.refresh(existing)
        return existing

    admin = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role=ROLE_ADMIN,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin
