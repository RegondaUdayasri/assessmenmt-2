"""CLI helper to create or promote an admin account for local setup."""
import argparse
import os

from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.schemas.user import UserCreate
from app.services.user_service import create_admin


def main() -> None:
    parser = argparse.ArgumentParser(description="Create or promote an admin user.")
    parser.add_argument(
        "--email",
        default=os.getenv("ADMIN_EMAIL", "admin@eventhub.local"),
        help="Admin email address",
    )
    parser.add_argument(
        "--name",
        default=os.getenv("ADMIN_NAME", "Platform Admin"),
        help="Admin full name",
    )
    parser.add_argument(
        "--password",
        default=os.getenv("ADMIN_PASSWORD", "AdminPass123!"),
        help="Password used when creating a brand-new admin user",
    )
    args = parser.parse_args()

    Base.metadata.create_all(bind=engine)
    data = UserCreate(email=args.email, full_name=args.name, password=args.password)
    with SessionLocal() as db:
        admin = create_admin(db, data)
        print(f"Admin ready: id={admin.id}, email={admin.email}, role={admin.role}")


if __name__ == "__main__":
    main()

