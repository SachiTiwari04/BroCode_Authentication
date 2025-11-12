"""
Dev seed script to insert sample users.

Usage:
  python -m database.seed
Requires DATABASE_URL to be configured.
"""

from database.base import get_session
from database.models import User


def main():
    with get_session() as db:
        u = User(username="demo")
        db.add(u)
        print(f"Seeded user id={u.id} username={u.username}")


if __name__ == "__main__":
    main()
