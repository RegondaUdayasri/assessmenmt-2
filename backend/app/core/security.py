"""Password hashing and JWT helpers."""
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings


def hash_password(plain_password: str) -> str:
    """Turn a plain password into a salted bcrypt hash that is safe to store."""
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Check a login attempt against a stored hash."""
    encoded = plain_password.encode("utf-8")
    # bcrypt 5.x raises ValueError for inputs longer than 72 bytes. Because
    # registration rejects >72-byte passwords, any longer input cannot match.
    if len(encoded) > 72:
        return False
    return bcrypt.checkpw(encoded, password_hash.encode("utf-8"))


def create_access_token(user_id: int) -> str:
    """Create a signed token that identifies the user and expires soon."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    payload = {"sub": str(user_id), "exp": expires_at}
    return jwt.encode(
        payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
    )


def decode_access_token(token: str) -> int:
    """Return the user id inside a valid token, or raise jwt.InvalidTokenError."""
    payload = jwt.decode(
        token,
        settings.jwt_secret_key,
        algorithms=[settings.jwt_algorithm],  # only this algorithm is accepted
        options={"require": ["exp", "sub"]},
    )
    try:
        return int(payload["sub"])
    except ValueError as error:
        raise jwt.InvalidTokenError("Token subject is not a user id") from error