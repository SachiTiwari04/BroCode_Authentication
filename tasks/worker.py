"""
Celery worker entrypoint for BroCode add-ons.

Usage:
  celery -A tasks.celery_app.app worker --loglevel=info
"""

from tasks.celery_app import app as celery_app

if __name__ == "__main__":
    celery_app.worker_main()
