"""
SQLAlchemy models for BroCode add-ons.

Entities:
- User: application user
- Request: scoring/enrollment requests with status and score
- Score: per-request features as JSONB
- ModelVersion: model tracking metadata
- AuditLog: on-chain anchor + tx hash mapping
"""

import uuid
from sqlalchemy import Column, String, Float, ForeignKey, DateTime, Integer, text
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB

Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    face_encoding = Column(JSONB, nullable=True)  # Store face encoding as JSON
    face_photo_path = Column(String, nullable=True)  # Path to stored face photo
    behavioral_profile = Column(JSONB, nullable=True)  # Store learned behavioral patterns
    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"), nullable=False)
    last_login = Column(DateTime, nullable=True)

    requests = relationship("Request", back_populates="user")


class Request(Base):
    __tablename__ = "requests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"), nullable=False)
    status = Column(String, nullable=True)
    fusion_score = Column(Float, nullable=True)
    model_version = Column(String, nullable=True)

    user = relationship("User", back_populates="requests")
    scores = relationship("Score", back_populates="request", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="request", cascade="all, delete-orphan")


class Score(Base):
    __tablename__ = "scores"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id = Column(UUID(as_uuid=True), ForeignKey("requests.id"), nullable=False)
    features = Column(JSONB, nullable=False)
    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"), nullable=False)

    request = relationship("Request", back_populates="scores")


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    tag = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"), nullable=False)
    model_sha256 = Column(String, nullable=True)
    metadata = Column(JSONB, nullable=True)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id = Column(UUID(as_uuid=True), ForeignKey("requests.id"), nullable=False)
    anchor_hash = Column(String, nullable=False)
    tx_hash = Column(String, nullable=True)
    chain = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=text("CURRENT_TIMESTAMP"), nullable=False)

    request = relationship("Request", back_populates="audit_logs")
