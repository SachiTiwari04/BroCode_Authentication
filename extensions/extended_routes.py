"""
Extended (opt-in) routes for BroCode add-ons.

Blueprint: 'ext' mounted at /ext (when registered).

Endpoints:
- POST /ext/score: Writes a Request+Score row, forwards payload to existing /api/score
  in the original app by creating an internal test_client request, enqueues a
  blockchain anchor task, and returns the original score response plus request_id.
- POST /ext/enroll: Example wrapper to create a Request row and enqueue retraining.

Registration (not automatic):
  from extensions.register_addons import register_all
  register_all(app)

This module does NOT import or modify app.py on import.
"""

from __future__ import annotations

import logging
from flask import Blueprint, request, jsonify
from typing import Dict, Any
from database import get_session, create_request_record
from database.models import Request
from tasks.blockchain_tasks import record_anchor_task
from tasks.retrain_tasks import retrain_user_model

logger = logging.getLogger(__name__)

bp = Blueprint("ext", __name__, url_prefix="/ext")


def _call_existing_score(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Call existing app's /api/score endpoint using its test_client.

    This avoids modifying original routes and keeps latency minimal. Requires
    that the 'app' module exposes a Flask app instance named 'app'.
    """
    import app as original
    with original.app.test_client() as client:
        resp = client.post("/api/score", json=payload)
        if resp.status_code != 200:
            raise RuntimeError(f"Upstream score failed: {resp.status_code} {resp.data!r}")
        return resp.get_json()  # type: ignore


@bp.route("/score", methods=["POST"])
def ext_score():
    payload = request.get_json(force=True) or {}
    # Persist request and raw features
    with get_session() as db:
        req = create_request_record(
            session=db,
            user_id=payload.get("user_id"),
            fusion_score=None,
            model_version="IF_1",
            features=payload,
            status="received",
        )
        req_id = str(req.id)

    # Call existing scoring route
    result = _call_existing_score(payload)

    # Update Request with score and enqueue anchor task
    with get_session() as db:
        r = db.get(Request, req.id)
        if r:
            r.fusion_score = float(result.get("fusion_score", 0.0))
            r.status = "scored"
        # enqueue async anchor task
        try:
            record_anchor_task.delay(req_id)
            queued = True
        except Exception:
            logger.exception("Failed to enqueue record_anchor_task")
            queued = False

    out = dict(result)
    out.update({"request_id": req_id, "anchor_queued": queued})
    return jsonify(out)


@bp.route("/enroll", methods=["POST"])
def ext_enroll():
    payload = request.get_json(force=True) or {}
    user_id = payload.get("user_id")
    with get_session() as db:
        req = create_request_record(
            session=db,
            user_id=user_id,
            fusion_score=None,
            model_version="IF_1",
            features=payload,
            status="enroll_received",
        )
        req_id = str(req.id)

    # Fire-and-forget retrain
    try:
        if user_id:
            retrain_user_model.delay(user_id)
    except Exception:
        logger.exception("Failed to enqueue retrain task")

    return jsonify({"ok": True, "request_id": req_id})
