"""
JWT utilities for BroCode add-ons.

Functions:
- issue_token(user_id: str, expiry_minutes: int = 60) -> str
- verify_token(token: str) -> dict (payload)

Reads JWT_SECRET from env.
"""

import os
import time
import jwt

JWT_SECRET = os.getenv("JWT_SECRET", "changeme")
ALGO = "HS256"


def issue_token(user_id: str, expiry_minutes: int = 60) -> str:
    now = int(time.time())
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + expiry_minutes * 60,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=ALGO)


def verify_token(token: str) -> dict:
    return jwt.decode(token, JWT_SECRET, algorithms=[ALGO])
