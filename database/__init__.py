"""
Public API for the database package.

Provides:
- get_session: contextmanager for DB sessions
- create_request_record: helper to persist a Request (+optional Score)
"""

from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from .base import get_session
from .models import Base, User, Request, Score, ModelVersion, AuditLog


def create_request_record(
    session: Session,
    user_id: Optional[str],
    fusion_score: Optional[float],
    model_version: Optional[str],
    features: Optional[Dict[str, Any]],
    status: str = "received",
) -> Request:
    """Create a Request row (and optional Score row) in a single helper.

    Returns the created Request instance (with id populated).
    """
    req = Request(user_id=user_id, fusion_score=fusion_score, model_version=model_version, status=status)
    session.add(req)
    session.flush()  # populate req.id
    if features is not None:
        s = Score(request_id=req.id, features=features)
        session.add(s)
    return req
