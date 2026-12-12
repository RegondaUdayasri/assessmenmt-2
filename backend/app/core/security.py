"""Password hashing helpers."""
import bcrypt


def hash_password(plain_password: str) -> str:
    """Turn a plain password into a salted bcrypt hash that is safe to store."""
    hashed = bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Check a login attempt against a stored hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"), password_hash.encode("utf-8")
    )