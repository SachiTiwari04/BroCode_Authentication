"""
Alembic migration environment for BroCode add-ons.

Run with:
  alembic -c database/migrations/alembic.ini upgrade head
"""

import os
from alembic import context
from sqlalchemy import create_engine, pool
from database.models import Base

# Alembic Config object
config = context.config

# Models metadata
target_metadata = Base.metadata

# Database URL from env
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg://brocode:password@localhost:5432/brocode")


def run_migrations_offline():
    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    engine = create_engine(DATABASE_URL, poolclass=pool.NullPool, future=True)
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata, compare_type=True)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
