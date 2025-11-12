"""
Celery tasks for blockchain anchoring.

Task:
- record_anchor_task(request_id):
  - Loads Request from DB
  - Computes anchor hash (sha256 of user_id|request_id|fusion_score|timestamp|nonce)
  - Submits on-chain via blockchain.onchain.record_anchor
  - Stores tx_hash in AuditLog (idempotent)
"""

import logging
import uuid
from celery.utils.log import get_task_logger
from tasks.celery_app import app
from database.base import get_session
from database.models import Request, AuditLog
from blockchain.onchain import compute_anchor, record_anchor

logger = get_task_logger(__name__)


@app.task(bind=True, max_retries=3, default_retry_delay=5)
def record_anchor_task(self, request_id: str):
    try:
        with get_session() as db:
            req = db.get(Request, uuid.UUID(str(request_id)))
            if not req:
                logger.error(f"Request not found: {request_id}")
                return False
            user_id = str(req.user_id) if req.user_id else "anon"
            ts = req.created_at.isoformat() if req.created_at else ""
            nonce = str(uuid.uuid4())
            anchor = compute_anchor(user_id, str(req.id), float(req.fusion_score or 0.0), ts, nonce)

            # Idempotency: if an AuditLog with tx_hash already exists for this request, skip
            existing = (
                db.query(AuditLog)
                .filter(AuditLog.request_id == req.id, AuditLog.tx_hash.isnot(None))
                .first()
            )
            if existing:
                logger.info(f"Anchor already recorded for request {request_id}: {existing.tx_hash}")
                return existing.tx_hash

            tx_hash = record_anchor(anchor)

            # Upsert AuditLog
            al = (
                db.query(AuditLog)
                .filter(AuditLog.request_id == req.id)
                .first()
            )
            if not al:
                al = AuditLog(request_id=req.id, anchor_hash=anchor.hex(), tx_hash=tx_hash, chain="ganache")
                db.add(al)
            else:
                al.anchor_hash = anchor.hex()
                al.tx_hash = tx_hash
                al.chain = al.chain or "ganache"
            logger.info(f"Recorded anchor for request {request_id} tx={tx_hash}")
            return tx_hash
    except Exception as exc:
        logger.exception("record_anchor_task failed, retrying...")
        raise self.retry(exc=exc)
