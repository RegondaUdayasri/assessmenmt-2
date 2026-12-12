"""Business-rule errors that the API turns into clean HTTP responses."""


class AppError(Exception):
    """Base class for expected errors. Each subclass carries its HTTP status."""

    status_code = 400

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


class ConflictError(AppError):
    """The request clashes with existing data (for example a duplicate)."""

    status_code = 409