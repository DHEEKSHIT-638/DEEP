from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.document import Script
from backend.app.models.evaluation import Evaluation
from backend.app.models.audit import AuditLog
from backend.app.schemas.evaluation import GovernanceActionRequest

router = APIRouter(prefix="/freeze", tags=["Governance & Freeze Center"])

@router.get("/ready-count")
def get_ready_to_freeze_count(db: Session = Depends(get_db)):
    count = db.query(Script).filter(Script.status == "completed").count()
    return {"readyCount": count}

@router.post("/freeze-all")
def freeze_all_completed(req: GovernanceActionRequest, db: Session = Depends(get_db)):
    completed_scripts = db.query(Script).filter(Script.status == "completed").all()
    if not completed_scripts:
        return {"status": "success", "frozenCount": 0, "message": "No completed scripts to freeze"}

    count = 0
    for s in completed_scripts:
        s.status = "frozen"
        count += 1
        
        # Also freeze matching Evaluation record
        eval_record = db.query(Evaluation).filter(Evaluation.script_id == s.id).first()
        if eval_record:
            eval_record.status = "frozen"
            eval_record.frozen_at = datetime.now(timezone.utc)

    # Permanent chained Audit Seal
    AuditLog.append_entry(
        db,
        actor_name="R. Balasubramanian",
        actor_role="admin",
        action="FREEZE_ALL_COMPLETED",
        entity_type="Script",
        entity_id=f"bulk_{count}",
        reason=req.reason or "Locked completed evaluations prior to result publication",
    )
    db.commit()

    return {"status": "success", "frozenCount": count}

@router.post("/unlock/{script_id}")
def unlock_script(script_id: str, req: GovernanceActionRequest, db: Session = Depends(get_db)):
    script = db.query(Script).filter(Script.id == script_id).first()
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")

    if not req.reason or len(req.reason.strip()) < 4:
        raise HTTPException(status_code=400, detail="A detailed audit reason is mandatory to unlock a frozen script")

    script.status = "assigned"
    
    eval_record = db.query(Evaluation).filter(Evaluation.script_id == script_id).first()
    if eval_record:
        eval_record.status = "assigned"

    AuditLog.append_entry(
        db,
        actor_name="A. Nair",
        actor_role="coord",
        action="UNLOCK_SCRIPT",
        entity_type="Script",
        entity_id=script_id,
        reason=req.reason,
    )
    db.commit()

    return {"status": "success", "message": f"Script {script_id} unlocked for correction"}
