"""
Celery tasks for ML retraining (stub wrapper for existing training code).

Task:
- retrain_user_model(user_id): Call/trigger the existing training workflow without modifying it.
  For now, this is a placeholder that logs and returns success. You can extend it to import
  the real training code when ready.
"""

import logging
from celery.utils.log import get_task_logger
from tasks.celery_app import app

logger = get_task_logger(__name__)


@app.task(bind=True, max_retries=3, default_retry_delay=10)
def retrain_user_model(self, user_id: str):
    try:
        logger.info(f"Retraining model for user {user_id} (stub)")
        # TODO: import and invoke real training pipeline when available
        return {"status": "ok", "user_id": user_id}
    except Exception as exc:
        logger.exception("retrain_user_model failed, retrying...")
        raise self.retry(exc=exc)
