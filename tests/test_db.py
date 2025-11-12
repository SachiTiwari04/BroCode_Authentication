import pytest
import uuid
from database.base import get_session
from database.models import User, Request, AuditLog
from blockchain.onchain import compute_anchor


@pytest.fixture
def db_session():
    """Provide a test DB session."""
    session = get_session()
    yield session
    session.close()


def test_db_models(db_session):
    """Test basic DB insert/read."""
    user = User(username="testuser")
    db_session.add(user)
    db_session.flush()
    req = Request(user_id=user.id, fusion_score=0.5, status="test")
    db_session.add(req)
    db_session.commit()

    # Read back
    u = db_session.get(User, user.id)
    assert u.username == "testuser"
    assert len(u.requests) == 1


def test_compute_anchor():
    """Test anchor computation."""
    anchor = compute_anchor("user123", "req456", 0.75, "2023-01-01T00:00:00", "nonce789")
    assert len(anchor) == 32  # bytes32
    assert isinstance(anchor, bytes)
