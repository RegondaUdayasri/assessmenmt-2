"""Reusable FastAPI dependencies, such as 'who is the logged-in user?'."""
import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.database.session import get_db
from app.models.user import ROLE_ADMIN, User

# auto_error=False lets us send our own consistent 401 instead of FastAPI's.
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Return the user behind the 'Authorization: Bearer <token>' header."""
    if credentials is None:
        raise UnauthorizedError("Not authenticated.")
    try:
        user_id = decode_access_token(credentials.credentials)
    except jwt.InvalidTokenError:
        raise UnauthorizedError("Invalid or expired token.")

    user = db.get(User, user_id)
    if user is None:
        raise UnauthorizedError("Invalid or expired token.")
    return user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Allow only admin users to continue; reject regular users with 403."""
    if current_user.role != ROLE_ADMIN:
        raise ForbiddenError("Admin access required.")
    return current_user