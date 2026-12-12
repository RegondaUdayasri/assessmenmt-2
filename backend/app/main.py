"""Application entry point: creates the FastAPI app and registers routes."""
from fastapi import FastAPI

from app.api import auth

app = FastAPI(title="Event Ticket Booking System")
app.include_router(auth.router)


@app.get("/health")
def health_check() -> dict:
    """Lets us (and deployment platforms) check that the API is running."""
    return {"status": "ok"}