"""Tests for Event Management endpoints (/api/events)."""
from datetime import datetime, timedelta, timezone

import pytest


def future_iso(days: int = 7, hours: int = 0) -> str:
    """Return an ISO-8601 UTC timestamp in the future (without tz suffix for SQLite)."""
    dt = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0) + timedelta(
        days=days, hours=hours
    )
    return dt.isoformat()


def past_iso(days: int = 2) -> str:
    """Return an ISO-8601 UTC timestamp in the past."""
    dt = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0) - timedelta(days=days)
    return dt.isoformat()


def make_event_payload(**overrides) -> dict:
    base = {
        "event_code": "ROCK-2027",
        "name": "Indie Rock Night",
        "venue": "Grand Arena",
        "category": "concert",
        "date_time": future_iso(days=10),
        "ticket_price": 49.50,
        "available_seats": 120,
    }
    return {**base, **overrides}


# ---------- POST /api/events ----------


def test_admin_can_create_event(client, admin_headers):
    payload = make_event_payload()
    response = client.post("/api/events", json=payload, headers=admin_headers)

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body["id"], int)
    assert body["event_code"] == "ROCK-2027"
    assert body["name"] == "Indie Rock Night"
    assert body["venue"] == "Grand Arena"
    assert body["category"] == "concert"
    assert float(body["ticket_price"]) == pytest.approx(49.50)
    assert body["available_seats"] == 120


def test_regular_user_cannot_create_event(client, user_headers):
    response = client.post(
        "/api/events", json=make_event_payload(), headers=user_headers
    )

    assert response.status_code == 403


def test_unauthenticated_cannot_create_event(client):
    response = client.post("/api/events", json=make_event_payload())

    assert response.status_code == 401


def test_duplicate_event_code_is_rejected_with_409(client, admin_headers):
    first = client.post("/api/events", json=make_event_payload(), headers=admin_headers)
    assert first.status_code == 201

    duplicate = client.post(
        "/api/events",
        json=make_event_payload(name="Different Concert"),
        headers=admin_headers,
    )

    assert duplicate.status_code == 409
    assert "code" in duplicate.json()["detail"].lower()


@pytest.mark.parametrize(
    "field, value",
    [
        ("event_code", "   "),
        ("name", "   "),
        ("venue", ""),
        ("category", " "),
        ("ticket_price", -10),
        ("available_seats", -1),
    ],
)
def test_create_event_with_invalid_fields_returns_422(client, admin_headers, field, value):
    response = client.post(
        "/api/events",
        json=make_event_payload(**{field: value}),
        headers=admin_headers,
    )

    assert response.status_code == 422


# ---------- GET /api/events & GET /api/events/{id} ----------


def test_list_events_requires_authentication(client):
    response = client.get("/api/events")

    assert response.status_code == 401


def test_list_events_returns_only_upcoming_events_in_date_order(
    client, admin_headers, user_headers
):
    client.post(
        "/api/events",
        json=make_event_payload(
            event_code="PAST-1", name="Old Show", date_time=past_iso(3)
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=make_event_payload(
            event_code="LATER-1", name="Later Show", date_time=future_iso(20)
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=make_event_payload(
            event_code="SOON-1", name="Soon Show", date_time=future_iso(5)
        ),
        headers=admin_headers,
    )

    response = client.get("/api/events", headers=user_headers)

    assert response.status_code == 200
    names = [event["name"] for event in response.json()]
    assert names == ["Soon Show", "Later Show"]


def test_get_event_by_id_returns_details_or_404(client, admin_headers, user_headers):
    created = client.post(
        "/api/events", json=make_event_payload(), headers=admin_headers
    ).json()

    found = client.get(f"/api/events/{created['id']}", headers=user_headers)
    assert found.status_code == 200
    assert found.json()["event_code"] == "ROCK-2027"

    missing = client.get("/api/events/99999", headers=user_headers)
    assert missing.status_code == 404


# ---------- GET /api/events/search ----------


def test_search_events_filters_by_name_venue_category_date_and_price(
    client, admin_headers, user_headers
):
    events = [
        make_event_payload(
            event_code="CONF-1",
            name="Python Summit",
            venue="Tech Hall",
            category="conference",
            date_time=future_iso(5),
            ticket_price=150.00,
        ),
        make_event_payload(
            event_code="CONC-1",
            name="Jazz Evening",
            venue="Blue Note Club",
            category="concert",
            date_time=future_iso(12),
            ticket_price=40.00,
        ),
        make_event_payload(
            event_code="SPRT-1",
            name="City Marathon",
            venue="Central Park",
            category="sports",
            date_time=future_iso(25),
            ticket_price=25.00,
        ),
    ]
    for ev in events:
        assert client.post("/api/events", json=ev, headers=admin_headers).status_code == 201

    by_name = client.get("/api/events/search?name=python", headers=user_headers)
    assert [e["event_code"] for e in by_name.json()] == ["CONF-1"]

    by_venue = client.get("/api/events/search?venue=blue note", headers=user_headers)
    assert [e["event_code"] for e in by_venue.json()] == ["CONC-1"]

    by_category = client.get("/api/events/search?category=sports", headers=user_headers)
    assert [e["event_code"] for e in by_category.json()] == ["SPRT-1"]

    by_price = client.get(
        "/api/events/search?min_price=30&max_price=100", headers=user_headers
    )
    assert [e["event_code"] for e in by_price.json()] == ["CONC-1"]

    by_date = client.get(
        f"/api/events/search?start_date={future_iso(10)}&end_date={future_iso(15)}",
        headers=user_headers,
    )
    assert [e["event_code"] for e in by_date.json()] == ["CONC-1"]


# ---------- PUT /api/events/{id} ----------


def test_admin_can_update_event_and_keep_same_code(client, admin_headers):
    created = client.post(
        "/api/events", json=make_event_payload(), headers=admin_headers
    ).json()

    updated = client.put(
        f"/api/events/{created['id']}",
        json=make_event_payload(name="Indie Rock Night Deluxe", ticket_price=59.99),
        headers=admin_headers,
    )

    assert updated.status_code == 200
    assert updated.json()["name"] == "Indie Rock Night Deluxe"
    assert float(updated.json()["ticket_price"]) == pytest.approx(59.99)


def test_update_event_with_another_events_code_returns_409(client, admin_headers):
    first = client.post(
        "/api/events",
        json=make_event_payload(event_code="CODE-A"),
        headers=admin_headers,
    ).json()
    second = client.post(
        "/api/events",
        json=make_event_payload(event_code="CODE-B"),
        headers=admin_headers,
    ).json()

    conflict = client.put(
        f"/api/events/{second['id']}",
        json=make_event_payload(event_code=first["event_code"]),
        headers=admin_headers,
    )

    assert conflict.status_code == 409


def test_regular_user_cannot_update_event(client, admin_headers, user_headers):
    created = client.post(
        "/api/events", json=make_event_payload(), headers=admin_headers
    ).json()

    response = client.put(
        f"/api/events/{created['id']}",
        json=make_event_payload(name="Hacked"),
        headers=user_headers,
    )

    assert response.status_code == 403


def test_update_missing_event_returns_404(client, admin_headers):
    response = client.put(
        "/api/events/99999", json=make_event_payload(), headers=admin_headers
    )

    assert response.status_code == 404


# ---------- DELETE /api/events/{id} ----------


def test_admin_can_delete_event(client, admin_headers, user_headers):
    created = client.post(
        "/api/events", json=make_event_payload(), headers=admin_headers
    ).json()

    deleted = client.delete(f"/api/events/{created['id']}", headers=admin_headers)
    assert deleted.status_code == 204

    check = client.get(f"/api/events/{created['id']}", headers=user_headers)
    assert check.status_code == 404


def test_regular_user_cannot_delete_event(client, admin_headers, user_headers):
    created = client.post(
        "/api/events", json=make_event_payload(), headers=admin_headers
    ).json()

    response = client.delete(f"/api/events/{created['id']}", headers=user_headers)
    assert response.status_code == 403


def test_delete_missing_event_returns_404(client, admin_headers):
    response = client.delete("/api/events/99999", headers=admin_headers)
    assert response.status_code == 404

