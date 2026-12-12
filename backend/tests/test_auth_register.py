"""Tests for POST /api/auth/register."""
import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User

URL = "/api/auth/register"

VALID_USER = {
    "email": "alice@example.com",
    "full_name": "Alice Johnson",
    "password": "StrongPass123",
}


def register(client, **overrides):
    """Send a registration request, overriding any field of VALID_USER."""
    return client.post(URL, json={**VALID_USER, **overrides})


def test_register_creates_user_and_hides_password(client):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "alice@example.com"
    assert body["full_name"] == "Alice Johnson"
    assert body["role"] == "user"
    assert "id" in body
    assert "password" not in body
    assert "password_hash" not in body


def test_password_is_stored_as_a_hash(client, db_engine):
    register(client)

    with Session(db_engine) as db:
        user = db.scalars(select(User)).one()

    assert user.password_hash != VALID_USER["password"]
    assert user.password_hash.startswith("$2")  # bcrypt hashes start with $2


def test_duplicate_email_is_rejected_with_409(client):
    register(client)

    response = register(client)

    assert response.status_code == 409
    assert "already" in response.json()["detail"].lower()


def test_duplicate_email_check_ignores_letter_case(client):
    register(client)

    response = register(client, email="ALICE@Example.com")

    assert response.status_code == 409


def test_email_is_stored_in_lowercase(client):
    response = register(client, email="Alice@Example.com")

    assert response.status_code == 201
    assert response.json()["email"] == "alice@example.com"


@pytest.mark.parametrize(
    "field, value",
    [
        ("email", "not-an-email"),
        ("full_name", "   "),
        ("password", "short"),
        ("password", "x" * 73),
        ("password", "é" * 40),  # only 40 characters, but 80 bytes
    ],
)
def test_invalid_input_returns_422(client, field, value):
    response = register(client, **{field: value})

    assert response.status_code == 422


def test_role_sent_in_request_is_ignored(client):
    response = register(client, role="admin")

    assert response.status_code == 201
    assert response.json()["role"] == "user"