"""Application entry point: creates the FastAPI app and registers routes."""
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import models  # noqa: F401 - ensures SQLAlchemy registers all ORM tables
from app.api import auth, bookings, events
from app.core.config import settings
from app.core.exceptions import AppError
from app.database.base import Base
from app.database.session import engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure database tables exist when the API starts."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Event Ticket Booking System", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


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