"""
Database engine and session factory for BroCode add-ons (Postgres + SQLAlchemy).

Usage:
- from database.base import get_session
- with get_session() as db: ...

Reads DATABASE_URL from environment. If a psycopg2 URL is provided, it is normalized to use
psycopg (psycopg3) driver to match pinned dependencies.
"""

import os
import logging
from contextlib import contextmanager
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

logger = logging.getLogger(__name__)

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg://brocode:password@localhost:5432/brocode")


def _normalize_url(url: str) -> str:
    if url.startswith("postgresql+psycopg2://"):
        logger.warning("DATABASE_URL uses psycopg2; normalizing to psycopg (psycopg3)")
        url = url.replace("postgresql+psycopg2://", "postgresql+psycopg://", 1)
    return url


ENGINE = create_engine(_normalize_url(DATABASE_URL), pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=ENGINE, autoflush=False, autocommit=False, future=True)


@contextmanager
def get_session():
    """Context manager that yields a SQLAlchemy session and handles commit/rollback."""
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
