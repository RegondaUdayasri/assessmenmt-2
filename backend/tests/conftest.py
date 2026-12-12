"""Shared pytest fixtures."""
import pytest
import os

# Settings are read when the app is imported, so the test secret must be set
# first. It is a throwaway value used only by automated tests.
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-for-automated-tests-only")
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.schemas.user import UserCreate
from app.services import user_service


@pytest.fixture()
def db_engine(tmp_path):
    """A brand-new SQLite *file* database for every single test.

    A file (not :memory:) is used so that later concurrency tests can open
    several connections to the same database.
    """
    engine = create_engine(
        f"sqlite:///{tmp_path / 'test.db'}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine, "connect")
    def _configure_sqlite_pragma(dbapi_connection, _connection_record) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA busy_timeout=5000")
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture()
def db_session(db_engine):
    """A database session for tests that call the service layer directly."""
    with Session(db_engine) as session:
        yield session


@pytest.fixture()
def client(db_engine):
    """A test client whose requests use the temporary test database."""
    TestingSession = sessionmaker(bind=db_engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def user_headers(client):
    """Register and log in a regular user, returning Authorization headers."""
    client.post(
        "/api/auth/register",
        json={
            "email": "user@example.com",
            "full_name": "Regular User",
            "password": "UserPass123!",
        },
    )
    res = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "UserPass123!"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.fixture()
def admin_headers(client, db_session):
    """Seed and log in an admin user, returning Authorization headers."""
    user_service.create_admin(
        db_session,
        UserCreate(
            email="admin@example.com",
            full_name="Admin User",
            password="AdminPass123!",
        ),
    )
    res = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "AdminPass123!"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}
