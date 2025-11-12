"""
Celery application configuration for BroCode add-ons.

Env:
  REDIS_URL (e.g., redis://redis:6379/0)
  CELERY_EAGER ("1" to run tasks synchronously during tests)

Usage:
  from tasks.celery_app import app
  app.send_task(...)
"""

import os
from celery import Celery

BROKER_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
BACKEND_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

app = Celery("brocode", broker=BROKER_URL, backend=BACKEND_URL)

# Basic config
app.conf.update(
    task_acks_late=True,
    task_default_retry_delay=5,  # seconds
    task_routes={
        "tasks.blockchain_tasks.*": {"queue": "blockchain"},
        "tasks.retrain_tasks.*": {"queue": "ml"},
    },
)

# Eager mode for tests
if os.getenv("CELERY_EAGER") == "1":
    app.conf.task_always_eager = True
    app.conf.task_eager_propagates = True
