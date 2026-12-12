"""Business-rule errors that the API turns into clean HTTP responses."""


class AppError(Exception):
    """Base class for expected errors. Each subclass carries its HTTP status."""

    status_code = 400
    headers: dict[str, str] | None = None

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


class ConflictError(AppError):
    """The request clashes with existing data (for example a duplicate)."""

    status_code = 409


class UnauthorizedError(AppError):
    """The caller is not logged in, or their credentials or token are invalid."""

    status_code = 401
    headers = {"WWW-Authenticate": "Bearer"}


class ForbiddenError(AppError):
    """The caller is logged in, but lacks permission for this action."""

    status_code = 403


class NotFoundError(AppError):
    """The requested record does not exist."""

    status_code = 404


class BadRequestError(AppError):
    """The request violates a domain business rule."""

    status_code = 400