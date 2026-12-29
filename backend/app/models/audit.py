import hashlib
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, JSON, Text
from backend.app.core.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, nullable=True)
    actor_name = Column(String(100), nullable=False)
    actor_role = Column(String(30), nullable=False)
    action = Column(String(50), nullable=False)  # e.g. FREEZE, UNLOCK, DECODE_MAPPING, ALLOCATE, SUBMIT_EVALUATION
    entity_type = Column(String(50), nullable=False)  # e.g. Script, Evaluation, Vault, Batch
    entity_id = Column(String(100), nullable=False)
    reason = Column(Text, nullable=True)
    metadata_json = Column(JSON, default=dict)
    sha256_seal = Column(String(64), nullable=False)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    @staticmethod
    def compute_seal(actor: str, action: str, entity: str, entity_id: str, ts: str, prev_seal: str = "") -> str:
        payload = f"{actor}|{action}|{entity}|{entity_id}|{ts}|{prev_seal}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    @classmethod
    def append_entry(
        cls,
        db,
        actor_name: str,
        actor_role: str,
        action: str,
        entity_type: str,
        entity_id: str,
        reason: str = "",
        metadata_json: dict | None = None,
        actor_id: int | None = None,
    ) -> "AuditLog":
        """Creates and adds a cryptographically chained AuditLog entry."""
        ts_now = datetime.now(timezone.utc)
        prev = db.query(cls).order_by(cls.id.desc()).first()
        prev_seal = prev.sha256_seal if prev else ""
        meta = dict(metadata_json or {})
        meta["prev_seal"] = prev_seal
        meta["seal_ts"] = ts_now.isoformat()
        seal = cls.compute_seal(actor_name, action, entity_type, entity_id, ts_now.isoformat(), prev_seal)
        entry = cls(
            actor_id=actor_id,
            actor_name=actor_name,
            actor_role=actor_role,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            reason=reason,
            metadata_json=meta,
            sha256_seal=seal,
            timestamp=ts_now,
        )
        db.add(entry)
        return entry
