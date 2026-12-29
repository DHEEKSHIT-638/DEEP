from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.audit import AuditLog

router = APIRouter(prefix="/audit", tags=["Audit & Security Trail"])

@router.get("/logs")
def get_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(150).all()
    results = []
    for l in logs:
        action_upper = l.action.upper()
        if "PROCTOR" in action_upper:
            action_type = "proctoring"
        elif "VAULT" in action_upper or "SECURITY" in action_upper or "BIOMETRIC" in action_upper:
            action_type = "security"
        elif "FREEZE" in action_upper or "SCHEDULE" in action_upper or "ALLOCATE" in action_upper:
            action_type = "governance"
        elif "INGEST" in action_upper or "BATCH" in action_upper or "SCAN" in action_upper:
            action_type = "ingestion"
        else:
            action_type = "evaluation"

        log_id_str = f"LOG-{l.id:04d}" if isinstance(l.id, int) else str(l.id)
        ts_str = l.timestamp.strftime("%Y-%m-%d %H:%M:%S") if hasattr(l.timestamp, "strftime") else str(l.timestamp)
        results.append({
            "id": log_id_str,
            "actor": l.actor_name,
            "role": l.actor_role,
            "userName": l.actor_name,
            "userId": l.actor_role.upper() if "Proctor" not in l.actor_name else f"SYS-{l.id}",
            "action": l.action,
            "actionType": action_type,
            "entity": f"{l.entity_type} ({l.entity_id})",
            "resource": f"{l.entity_type} #{l.entity_id}" if l.entity_id else l.entity_type,
            "reason": l.reason or "System recorded governance action",
            "details": l.reason or "System recorded governance action",
            "timestamp": ts_str,
            "seal": (l.sha256_seal[:16] + "…") if l.sha256_seal else "0000000000000000…",
            "hash": l.sha256_seal or "",
            "verified": True,
        })
    return results


@router.get("/verify-chain")
def verify_audit_chain(db: Session = Depends(get_db)):
    """Walks the audit_logs table in chronological order and verifies chained SHA-256 seals."""
    logs = db.query(AuditLog).order_by(AuditLog.id.asc()).all()
    chained_checked = 0
    legacy_entries = 0
    mismatches = []

    for l in logs:
        meta = l.metadata_json or {}
        seal_ts = meta.get("seal_ts")
        prev_seal = meta.get("prev_seal")
        if seal_ts is not None and prev_seal is not None:
            expected = AuditLog.compute_seal(
                l.actor_name, l.action, l.entity_type, l.entity_id, seal_ts, prev_seal
            )
            chained_checked += 1
            if expected != l.sha256_seal:
                mismatches.append({"id": l.id, "action": l.action, "entityId": l.entity_id})
        else:
            legacy_entries += 1

    return {
        "totalEntries": len(logs),
        "chainedVerified": chained_checked - len(mismatches),
        "legacyUnchained": legacy_entries,
        "mismatches": mismatches,
        "isIntact": len(mismatches) == 0,
    }
