"""Tests for ticket booking, add-seats, cancellation, and concurrency safety."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker

from app.database.session import get_db
from app.main import app


def future_iso(days: int = 7) -> str:
    dt = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0) + timedelta(
        days=days
    )
    return dt.isoformat()


def past_iso(days: int = 2) -> str:
    dt = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0) - timedelta(
        days=days
    )
    return dt.isoformat()


def create_event(client, admin_headers, **overrides) -> dict:
    payload = {
        "event_code": "BOOK-101",
        "name": "Symphony Live",
        "venue": "City Concert Hall",
        "category": "concert",
        "date_time": future_iso(10),
        "ticket_price": 50.00,
        "available_seats": 10,
        **overrides,
    }
    res = client.post("/api/events", json=payload, headers=admin_headers)
    assert res.status_code == 201
    return res.json()


def register_and_login(client, email: str, name: str = "Test User") -> dict:
    client.post(
        "/api/auth/register",
        json={"email": email, "full_name": name, "password": "Password123!"},
    )
    res = client.post(
        "/api/auth/login",
        json={"email": email, "password": "Password123!"},
    )
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


# ---------- POST /api/events/{id}/book ----------


def test_user_can_book_tickets_and_seats_decrease(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, ticket_price=45.00, available_seats=10)

    res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    )

    assert res.status_code == 201
    booking = res.json()
    assert booking["event_id"] == event["id"]
    assert booking["tickets"] == 3
    assert float(booking["total_price"]) == pytest.approx(135.00)
    assert booking["status"] == "confirmed"
    assert "booked_at" in booking

    updated_event = client.get(
        f"/api/events/{event['id']}", headers=user_headers
    ).json()
    assert updated_event["available_seats"] == 7


@pytest.mark.parametrize("bad_tickets", [0, -1, -5, 1.5, True])
def test_booking_invalid_ticket_count_is_rejected_and_seats_unchanged(
    client, admin_headers, user_headers, bad_tickets
):
    event = create_event(client, admin_headers, available_seats=10)

    res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": bad_tickets},
        headers=user_headers,
    )

    assert res.status_code == 422
    after = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 10


def test_booking_more_than_available_seats_fails_without_modifying_seats(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, available_seats=4)

    res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 5},
        headers=user_headers,
    )

    assert res.status_code == 400
    assert "seat" in res.json()["detail"].lower()

    after = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 4


def test_booking_past_event_is_rejected(client, admin_headers, user_headers):
    past_event = create_event(
        client,
        admin_headers,
        event_code="PAST-EVT",
        date_time=past_iso(1),
        available_seats=10,
    )

    res = client.post(
        f"/api/events/{past_event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )

    assert res.status_code == 400
    assert "past" in res.json()["detail"].lower() or "started" in res.json()["detail"].lower()

    after = client.get(f"/api/events/{past_event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 10


def test_booking_nonexistent_event_returns_404(client, user_headers):
    res = client.post(
        "/api/events/99999/book", json={"tickets": 1}, headers=user_headers
    )
    assert res.status_code == 404


def test_booking_preserves_historical_ticket_price_after_event_price_change(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, ticket_price=50.00, available_seats=10)

    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    ).json()
    assert float(booking["total_price"]) == pytest.approx(100.00)

    # Admin raises the ticket price afterwards
    client.put(
        f"/api/events/{event['id']}",
        json={
            "event_code": event["event_code"],
            "name": event["name"],
            "venue": event["venue"],
            "category": event["category"],
            "date_time": event["date_time"],
            "ticket_price": 85.00,
            "available_seats": 8,
        },
        headers=admin_headers,
    )

    my_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    assert len(my_bookings) == 1
    assert float(my_bookings[0]["total_price"]) == pytest.approx(100.00)


# ---------- Concurrency safety ----------


def test_concurrent_bookings_cannot_oversell_remaining_seats(
    db_engine, client, admin_headers
):
    event = create_event(
        client, admin_headers, event_code="RACE-1", available_seats=3
    )
    user_tokens = [
        register_and_login(client, f"racer{i}@example.com", f"Racer {i}")
        for i in range(6)
    ]

    # Each thread opens its own SQLAlchemy session and HTTP TestClient against
    # the shared SQLite file database to simulate simultaneous booking requests.
    TestingSession = sessionmaker(bind=db_engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    def attempt_booking(headers: dict) -> int:
        with TestClient(app) as thread_client:
            res = thread_client.post(
                f"/api/events/{event['id']}/book",
                json={"tickets": 2},
                headers=headers,
            )
            return res.status_code

    with ThreadPoolExecutor(max_workers=6) as pool:
        statuses = list(pool.map(attempt_booking, user_tokens))

    # Only ONE booking of 2 tickets can succeed out of 3 available seats!
    assert statuses.count(201) == 1
    assert statuses.count(400) == 5

    final_event = client.get(
        f"/api/events/{event['id']}", headers=user_tokens[0]
    ).json()
    assert final_event["available_seats"] == 1


# ---------- POST /api/events/{id}/add-seats ----------


def test_admin_can_add_seats_and_regular_user_is_forbidden(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, available_seats=10)

    forbidden = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 25},
        headers=user_headers,
    )
    assert forbidden.status_code == 403

    added = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 25},
        headers=admin_headers,
    )
    assert added.status_code == 200
    assert added.json()["available_seats"] == 35


def test_add_seats_rejects_non_positive_number(client, admin_headers):
    event = create_event(client, admin_headers, available_seats=10)

    res = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 0},
        headers=admin_headers,
    )
    assert res.status_code == 422


# ---------- GET /api/bookings/me & POST /api/bookings/{id}/cancel ----------


def test_user_views_only_their_own_bookings(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, available_seats=10)
    other_headers = register_and_login(client, "bob@example.com", "Bob")

    client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers
    )
    client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=other_headers
    )

    my_bookings = client.get("/api/bookings/me", headers=user_headers)
    assert my_bookings.status_code == 200
    assert len(my_bookings.json()) == 1
    assert my_bookings.json()[0]["tickets"] == 2
    assert my_bookings.json()[0]["event"]["name"] == "Symphony Live"


def test_user_can_cancel_own_booking_and_restore_seats(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, available_seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 4}, headers=user_headers
    ).json()

    cancelled = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"

    after = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 10


def test_booking_cannot_be_cancelled_twice(client, admin_headers, user_headers):
    event = create_event(client, admin_headers, available_seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers
    ).json()

    first = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert first.status_code == 200

    second = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert second.status_code == 400
    assert "already cancelled" in second.json()["detail"].lower()

    after = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 10


def test_other_user_cannot_cancel_someone_elses_booking(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, available_seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers
    ).json()
    other_headers = register_and_login(client, "intruder@example.com", "Intruder")

    res = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=other_headers
    )
    assert res.status_code == 403

    after = client.get(f"/api/events/{event['id']}", headers=user_headers).json()
    assert after["available_seats"] == 8


def test_cannot_cancel_booking_after_event_has_started(
    client, admin_headers, user_headers
):
    event = create_event(client, admin_headers, available_seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers
    ).json()

    # Move event start time into the past (simulating time passing before cancel)
    client.put(
        f"/api/events/{event['id']}",
        json={
            "event_code": event["event_code"],
            "name": event["name"],
            "venue": event["venue"],
            "category": event["category"],
            "date_time": past_iso(1),
            "ticket_price": event["ticket_price"],
            "available_seats": 8,
        },
        headers=admin_headers,
    )

    res = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert res.status_code == 400
    assert "started" in res.json()["detail"].lower()

