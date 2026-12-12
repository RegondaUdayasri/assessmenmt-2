"""Tests for admin accounts: creating them (seed script) and the admin check."""
import pytest
from sqlalchemy import select

from app.api import deps
from app.core import exceptions
from app.models.user import ROLE_ADMIN, ROLE_USER, User
from app.schemas.user import UserCreate
from app.services import user_service

# Modules are imported (not names) so each test fails on its own while the
# code is missing, instead of the whole file failing to import.

ADMIN = UserCreate(
    email="admin@example.com",
    full_name="Site Admin",
    password="AdminPass123",
)


def count_users(db_session) -> int:
    return len(db_session.scalars(select(User)).all())


def log_in(client, email, password) -> str:
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response.json()["access_token"]


def test_create_admin_makes_a_user_with_admin_role(db_session):
    user = user_service.create_admin(db_session, ADMIN)

    assert user.role == ROLE_ADMIN
    assert user.email == "admin@example.com"
    assert user.password_hash != ADMIN.password


def test_admin_can_log_in_and_is_reported_as_admin(client, db_session):
    user_service.create_admin(db_session, ADMIN)
    token = log_in(client, ADMIN.email, ADMIN.password)

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_create_admin_promotes_existing_user_and_keeps_their_password(client, db_session):
    client.post(
        "/api/auth/register",
        json={"email": ADMIN.email, "full_name": "Original Name", "password": "OriginalPass1"},
    )

    user_service.create_admin(db_session, ADMIN)

    assert count_users(db_session) == 1
    token = log_in(client, ADMIN.email, "OriginalPass1")  # the old password still works
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.json()["role"] == "admin"


def test_running_create_admin_twice_is_harmless(db_session):
    user_service.create_admin(db_session, ADMIN)
    user_service.create_admin(db_session, ADMIN)

    assert count_users(db_session) == 1


def test_require_admin_lets_an_admin_through():
    admin = User(email="a@example.com", full_name="A", password_hash="x", role=ROLE_ADMIN)

    assert deps.require_admin(admin) is admin


def test_require_admin_rejects_a_normal_user_with_403():
    user = User(email="u@example.com", full_name="U", password_hash="x", role=ROLE_USER)

    with pytest.raises(exceptions.ForbiddenError) as error:
        deps.require_admin(user)

    assert error.value.status_code == 403