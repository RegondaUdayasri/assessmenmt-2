"""Shared pytest fixtures."""
import pytest
import os

# Settings are read when the app is imported, so the test secret must be set
# first. It is a throwaway value used only by automated tests.
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-for-automated-tests-only")
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.database.base import Base
from app.database.session import get_db
from app.main import app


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