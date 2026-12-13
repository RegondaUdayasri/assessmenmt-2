# StagePass — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **FastAPI**, **SQLAlchemy**, **SQLite**, **React**, **Vite**, and **Tailwind CSS**, developed using **Test-Driven Development (TDD)** for the Incubyte Software Craftsperson Apprenticeship assessment.

---

## 1. Project Overview

StagePass enables users to register, sign in with JWT authentication, browse and search upcoming events, book tickets with concurrency-safe seat management, and cancel eligible bookings before an event begins. Administrators can create, update, and delete events and add seat inventory through a dedicated Admin Dashboard.

## 2. Problem Statement

Event ticketing platforms must enforce strict business rules around uniqueness, time boundaries, ownership, pricing history, and simultaneous bookings:

- Two events must never share the same event code.
- Users must never book past events or more tickets than available seats.
- Two concurrent users attempting to buy the last remaining seats must never oversell the event.
- Cancelled bookings must restore seats cleanly and prevent double cancellation.
- Historical ticket prices on confirmed bookings must remain unchanged even if an admin later updates an event's ticket price.

## 3. Features

### Authentication & Authorization
- User registration (`POST /api/auth/register`) with email normalization, input validation, bcrypt password hashing, and 72-byte bcrypt safety.
- User login (`POST /api/auth/login`) returning signed HS256 JWT tokens and identical `401` errors for unknown emails or wrong passwords (with timing-safe dummy hash verification).
- Role-based access control (`user` and `admin`), plus an idempotent CLI admin seeding utility (`python -m app.seed_admin`).

### Event Management
- Upcoming event listing (`GET /api/events`) sorted chronologically, plus single-event lookup (`GET /api/events/{id}`).
- Multi-criteria search (`GET /api/events/search`) by `name`, `venue`, `category`, date range (`start_date`, `end_date`), and price range (`min_price`, `max_price`).
- Admin-only event creation, editing, deletion, and seat addition (`POST`, `PUT`, `DELETE`, `POST /add-seats`).
- Duplicate `event_code` prevention (`409 Conflict`).
- Idempotent demo catalog seeding with 15 fictional Hyderabad events, dates relative to seed time, varied INR prices and availability, and no updates to existing event records.

### Ticket Booking & Cancellation
- Whole-number ticket booking (`>= 1`) with non-negative SQL `CHECK` constraints.
- Atomic conditional SQL `UPDATE` statements so concurrent booking requests cannot oversell remaining seats.
- Historical ticket price snapshot (`total_price = ticket_price * tickets`) stored at booking time.
- Booking history (`GET /api/bookings/me`) and pre-event cancellation (`POST /api/bookings/{id}/cancel`) with ownership enforcement (`403`), seat restoration, and atomic double-cancellation protection.

### Frontend Single-Page Application
- Responsive React + Tailwind CSS interface covering:
  - Registration & Login pages
  - Upcoming Events Dashboard with multi-criteria Search & Filtering
  - Event Details page with live total price preview
  - Inline & detail ticket booking with automatic `Sold Out` / `Event Started` disable states
  - My Bookings page with eligible cancellation
  - Admin Dashboard, Add Event form, Edit Event form, Delete, and Add Seats controls

---

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Python, FastAPI, SQLAlchemy 2.x, Pydantic v2, PyJWT, bcrypt |
| **Database** | SQLite (with `PRAGMA foreign_keys=ON` and `PRAGMA busy_timeout=5000`) |
| **Frontend** | React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios, Lucide Icons |
| **Testing** | Pytest, FastAPI `TestClient`, `pytest-cov`, Vitest, React Testing Library |

---

## 5. Architecture Overview

The backend follows a layered architecture that keeps HTTP routing, validation, business rules, and database persistence cleanly separated:

```text
HTTP Request
   │
   ▼
app/api/          (FastAPI routers & auth dependencies: get_current_user, require_admin)
   │
   ▼
app/schemas/      (Pydantic request validation & response serialization)
   │
   ▼
app/services/     (Domain business rules, atomic SQL updates, conflict & permission checks)
   │
   ▼
app/models/       (SQLAlchemy ORM models, relationships, and CHECK/UNIQUE constraints)
   │
   ▼
app/database/     (SQLAlchemy engine, SQLite PRAGMAs, and per-request session lifecycle)
```

The frontend follows a component-driven SPA architecture:
- `src/services/api.js`: Centralized Axios client with JWT request interceptor and FastAPI error normalizer.
- `src/context/AuthContext.jsx`: Session bootstrap via `/api/auth/me`, login, register, and logout state.
- `src/components/`: Reusable `Navbar`, `ProtectedRoute`, `EventCard`, `EventFilters`, `EventForm`, `AlertBanner`, and `LoadingSpinner`.
- `src/pages/`: Screen-level components mapped to routes in `src/App.jsx`.

---

## 6. Database Schema and Relationships

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    EVENTS ||--o{ BOOKINGS : receives

    USERS {
        int id PK
        string email UK
        string full_name
        string password_hash
        string role
        datetime created_at
    }

    EVENTS {
        int id PK
        string event_code UK
        string name
        string venue
        string category
        datetime date_time
        decimal ticket_price
        int available_seats
        datetime created_at
    }

    BOOKINGS {
        int id PK
        int user_id FK
        int event_id FK
        int tickets
        decimal total_price
        datetime booked_at
        string status
    }
```

Key integrity constraints:
- `users.email` and `events.event_code` enforce `UNIQUE` constraints at the database level.
- `events` enforces `CHECK (available_seats >= 0)` and `CHECK (ticket_price >= 0)`.
- `bookings` enforces `CHECK (tickets >= 1)` and foreign keys to `users.id` and `events.id` with `ON DELETE CASCADE`.

---

## 7. API Endpoint Documentation

All `/api/events` and `/api/bookings` endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description | Status Codes |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check | `200` |
| `POST` | `/api/auth/register` | Public | Register a new regular user | `201`, `409`, `422` |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT | `200`, `401`, `422` |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile | `200`, `401` |
| `POST` | `/api/events` | Admin | Create a new event | `201`, `401`, `403`, `409`, `422` |
| `GET` | `/api/events` | Authenticated | List upcoming events (`?include_past=true` optional) | `200`, `401` |
| `GET` | `/api/events/search` | Authenticated | Filter by `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price` | `200`, `401`, `422` |
| `GET` | `/api/events/{id}` | Authenticated | Fetch single event details | `200`, `401`, `404` |
| `PUT` | `/api/events/{id}` | Admin | Update event details | `200`, `401`, `403`, `404`, `409`, `422` |
| `DELETE` | `/api/events/{id}` | Admin | Delete an event | `204`, `401`, `403`, `404` |
| `POST` | `/api/events/{id}/book` | Authenticated | Book tickets (`{"tickets": 2}`) | `201`, `400`, `401`, `404`, `422` |
| `POST` | `/api/events/{id}/add-seats` | Admin | Add seats (`{"seats": 50}`) | `200`, `401`, `403`, `404`, `422` |
| `GET` | `/api/bookings/me` | Authenticated | View logged-in user's bookings | `200`, `401` |
| `POST` | `/api/bookings/{id}/cancel` | Owner | Cancel booking and restore seats | `200`, `400`, `401`, `403`, `404` |

---

## 8. Installation & Setup Instructions

### Prerequisites
- Python 3.11+ (tested on Python 3.15)
- Node.js 18+ and npm (tested on Node v20.10.0)
- Git

### Clone the Repository
```powershell
git clone <your-repo-url>
cd Incubyte-Assessment
```

### Backend Setup
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

Update `backend\.env` with a strong random `JWT_SECRET_KEY` (at least 32 characters), for example generated via:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Seed an Admin account (optional defaults or pass custom flags):
```powershell
Push-Location backend
..\.venv\Scripts\python.exe -m app.seed_admin --email admin@stagepass.dev --name "Site Admin" --password "AdminPass123!"
Pop-Location
```

Seed the fictional demo events (also ensures the default StagePass admin exists):
```powershell
Push-Location backend
..\.venv\Scripts\python.exe -m app.seed_demo
Pop-Location
```

The demo event codes make repeated runs safe: existing events and bookings are left untouched. Demo event dates are calculated relative to the day the command runs.

### Frontend Setup
```powershell
Push-Location frontend
Copy-Item .env.example .env
npm install
Pop-Location
```

---

## 9. Environment Configuration

### `backend/.env`
| Variable | Description | Example |
| --- | --- | --- |
| `JWT_SECRET_KEY` | Signing secret for HS256 JWT tokens (min 32 chars, required) | `change-me-to-a-long-random-string` |
| `DATABASE_URL` | SQLAlchemy connection string | `sqlite:///./event_booking.db` |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |

### `frontend/.env`
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL of the FastAPI backend | `http://127.0.0.1:8000` |

---

## 10. How to Run the Application

Open two terminals from the repository root:

**Terminal 1 — Backend API (`http://127.0.0.1:8000`)**
```powershell
Push-Location backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend SPA (`http://localhost:5173`)**
```powershell
Push-Location frontend
npm run dev
```

Interactive Swagger API docs are available at `http://127.0.0.1:8000/docs`.

---

## 11. How to Run Tests

**Backend Tests & Coverage (Pytest + pytest-cov)**
```powershell
Push-Location backend
..\.venv\Scripts\python.exe -m pytest -v --cov=app --cov-report=term-missing
Pop-Location
```

**Frontend Tests (Vitest + React Testing Library)**
```powershell
Push-Location frontend
npm test
Pop-Location
```

---

## 12. Test Results and Coverage

- **Backend (`pytest`)**: **76 passed** with **94% overall line coverage** after adding demo-seed idempotence and preservation tests. Includes multi-threaded concurrent booking tests (`ThreadPoolExecutor`) verifying zero seat overselling.
- **Frontend (`vitest`)**: **10 passed across 4 test files**, including event artwork fallback, category filtering, and password visibility. The production Vite build also completes successfully.

Full saved outputs are included in:
- [`test-reports/backend-coverage.txt`](test-reports/backend-coverage.txt)
- [`test-reports/frontend-tests.txt`](test-reports/frontend-tests.txt)

---

## 13. Screenshots

The existing screenshot files are from the earlier assessment build and are retained as historical references; they have not been recaptured for the current redesign.

| Screen | Preview |
| --- | --- |
| **Login Page** | ![Login Page](screenshots/01-login-page.png) |
| **Registration Page** | ![Registration Page](screenshots/02-register-page.png) |
| **Events Dashboard & Search** | ![Events Dashboard](screenshots/03-events-dashboard.png) |
| **Event Details & Booking** | ![Event Details](screenshots/04-event-details.png) |
| **My Bookings & Cancellation** | ![My Bookings](screenshots/05-my-bookings.png) |
| **Admin Dashboard** | ![Admin Dashboard](screenshots/06-admin-dashboard.png) |

---

## My AI Usage

### Tools Used
- **Claude**: Used during the initial phase to design the project structure, database/fixture setup, user registration validation, and JWT login flow.
- **Google Antigravity (Gemini)**: Used to complete the admin seeding and `require_admin` guard, Event Management APIs and search, Ticket Booking and Cancellation with concurrency-safe SQL updates, the React + Vite + Tailwind CSS frontend SPA, Vitest frontend tests, headless browser verification screenshots, and this documentation.
- **Copilot SDK in VS Code**: Assisted with the StagePass visual redesign, API-backed discovery and event pages, responsive authentication/booking/admin styling, Hyderabad demo-event seeding, and focused regression tests in this update.

### How AI Assisted Across the Lifecycle
- **Architecture Design**: Brainstormed the layered FastAPI structure (`api` -> `schemas` -> `services` -> `models`), SQLite concurrency strategy using atomic conditional SQL `UPDATE` statements (`WHERE available_seats >= tickets`), and React routing/context boundaries.
- **Test-Driven Development**: Generated failing Red-phase test suites first (registration rules, JWT tampering/expiration, admin role checks, event CRUD/search, multi-threaded concurrent booking race tests, and React component/page tests) before implementing Green-phase code.
- **Debugging**: Diagnosed a `bcrypt` 5.x `ValueError` on >72-byte login passwords, a missing `Session` import in the `db_session` fixture, and an input-clearing UX bug caught by React Testing Library where clearing the ticket quantity input snapped back to `1` before typing a new number.
- **Current redesign**: Used Copilot SDK assistance to refine the dark nightlife visual system, add category-based discovery and graceful event-image fallbacks, and verify that the sample catalog is future-dated, repeatable, and non-destructive to existing records. Reviewed and ran the added tests and frontend build.

### Decisions I Made & Verification
- Chose atomic conditional `UPDATE` statements plus `PRAGMA busy_timeout=5000` over Python-level locks so concurrency safety works reliably across worker threads and connections.
- Kept naive UTC normalization in `app/core/time.py` and `frontend/src/utils/formatters.js` so SQLite datetime comparisons match browser displays consistently.
- Verified every AI-generated change by running `pytest` in Red and Green phases, running `vitest` and `vite build`, and inspecting live browser renders of the running frontend and backend together.

### What I Learned
- Why Red-Green-Refactor catches subtle edge cases early (like `StrictInt` rejecting booleans such as `True` in JSON, or input clearing UX issues).
- How database `CHECK` constraints and atomic conditional updates protect invariants under race conditions better than read-then-write application logic.

---

## 14. Future Improvements

- Migrate from SQLite to PostgreSQL for multi-instance production deployments and add Alembic schema migrations.
- Add pagination (`limit` / `offset`) to event listing and search endpoints for large catalogs.
- Add booking confirmation emails and downloadable PDF/QR ticket passes.
- Deploy backend (Render / Railway) and frontend (Vercel / Netlify) with managed database persistence.

