"""Application entry point: creates the FastAPI app and registers routes."""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api import auth, events
from app.core.exceptions import AppError

app = FastAPI(title="Event Ticket Booking System")
app.include_router(auth.router)
app.include_router(events.router)


@app.exception_handler(AppError)
async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
    """Turn any business-rule error into a JSON response with the right status."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers=exc.headers,
    )

@app.get("/health")
def health_check() -> dict:
    """Lets us (and deployment platforms) check that the API is running."""
    return {"status": "ok"}