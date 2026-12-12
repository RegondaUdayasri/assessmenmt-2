"""Business logic for logging in."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User

# One message for every login failure, so attackers cannot tell which emails
# are registered.
INVALID_CREDENTIALS = "Invalid email or password."

# When the email is unknown we still check a password against this throwaway
# hash. That makes "unknown email" take about as long as "wrong password", so
# response time does not reveal which emails exist.
_DUMMY_HASH = hash_password("dummy-password-for-timing")


def authenticate(db: Session, email: str, password: str) -> str:
    """Return an access token for valid credentials, otherwise raise 401."""
    user = db.scalar(select(User).where(User.email == email))
    password_hash = user.password_hash if user else _DUMMY_HASH
    password_ok = verify_password(password, password_hash)

    if user is None or not password_ok:
        raise UnauthorizedError(INVALID_CREDENTIALS)
    return create_access_token(user.id)