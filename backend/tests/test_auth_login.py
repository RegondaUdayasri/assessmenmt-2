"""Tests for POST /api/auth/login and the token-protected GET /api/auth/me."""
from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.core.config import settings

REGISTER_URL = "/api/auth/register"
LOGIN_URL = "/api/auth/login"
ME_URL = "/api/auth/me"

USER = {
    "email": "alice@example.com",
    "full_name": "Alice Johnson",
    "password": "StrongPass123",
}


@pytest.fixture()
def registered_user(client):
    response = client.post(REGISTER_URL, json=USER)
    assert response.status_code == 201
    return response.json()


def login(client, email=USER["email"], password=USER["password"]):
    return client.post(LOGIN_URL, json={"email": email, "password": password})


def make_token(sub=None, *, secret=None, minutes=30, algorithm="HS256"):
    """Build a token by hand so tests can create good and bad ones."""
    payload = {"exp": datetime.now(timezone.utc) + timedelta(minutes=minutes)}
    if sub is not None:
        payload["sub"] = str(sub)  # PyJWT requires the subject to be a string
    if algorithm == "none":
        return jwt.encode(payload, None, algorithm="none")
    key = settings.jwt_secret_key if secret is None else secret
    return jwt.encode(payload, key, algorithm=algorithm)


def auth_header(token):
    return {"Authorization": f"Bearer {token}"}


# ---------- POST /api/auth/login ----------

def test_login_returns_bearer_token(client, registered_user):
    response = login(client)

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and body["access_token"]


def test_token_identifies_the_user_and_expires_later(client, registered_user):
    token = login(client).json()["access_token"]

    payload = jwt.decode(
        token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
    )

    assert payload["sub"] == str(registered_user["id"])
    assert payload["exp"] > datetime.now(timezone.utc).timestamp()


def test_wrong_password_returns_401(client, registered_user):
    response = login(client, password="WrongPassword1")

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."


def test_unknown_email_returns_same_401_as_wrong_password(client, registered_user):
    wrong_password = login(client, password="WrongPassword1")
    unknown_email = login(client, email="nobody@example.com")

    assert unknown_email.status_code == 401
    assert unknown_email.json() == wrong_password.json()


def test_login_ignores_email_letter_case(client, registered_user):
    response = login(client, email="ALICE@Example.com")

    assert response.status_code == 200


@pytest.mark.parametrize("missing", ["email", "password"])
def test_login_with_missing_field_returns_422(client, missing):
    body = {"email": USER["email"], "password": USER["password"]}
    del body[missing]

    response = client.post(LOGIN_URL, json=body)

    assert response.status_code == 422


# ---------- GET /api/auth/me (token checking) ----------

def test_me_returns_current_user(client, registered_user):
    token = login(client).json()["access_token"]

    response = client.get(ME_URL, headers=auth_header(token))

    assert response.status_code == 200
    body = response.json()
    assert body["email"] == USER["email"]
    assert body["id"] == registered_user["id"]
    assert "password_hash" not in body


def test_me_without_token_returns_401(client):
    response = client.get(ME_URL)

    assert response.status_code == 401


@pytest.mark.parametrize("token", ["garbage", "a.b.c"])
def test_me_with_malformed_token_returns_401(client, token):
    response = client.get(ME_URL, headers=auth_header(token))

    assert response.status_code == 401


def test_me_with_token_signed_by_wrong_secret_returns_401(client, registered_user):
    forged = make_token(registered_user["id"], secret="a-different-secret-key-that-is-long-enough")

    response = client.get(ME_URL, headers=auth_header(forged))

    assert response.status_code == 401


def test_me_with_expired_token_returns_401(client, registered_user):
    expired = make_token(registered_user["id"], minutes=-5)

    response = client.get(ME_URL, headers=auth_header(expired))

    assert response.status_code == 401


def test_me_with_unsigned_token_returns_401(client, registered_user):
    unsigned = make_token(registered_user["id"], algorithm="none")

    response = client.get(ME_URL, headers=auth_header(unsigned))

    assert response.status_code == 401


def test_me_with_token_for_unknown_user_returns_401(client):
    token = make_token(9999)

    response = client.get(ME_URL, headers=auth_header(token))

    assert response.status_code == 401


def test_me_with_token_missing_subject_returns_401(client):
    token = make_token(sub=None)

    response = client.get(ME_URL, headers=auth_header(token))

    assert response.status_code == 401


def test_login_with_overlong_password_returns_401_not_a_crash(client, registered_user):
    response = login(client, password="é" * 40)  # 80 bytes, over bcrypt's limit

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password."
