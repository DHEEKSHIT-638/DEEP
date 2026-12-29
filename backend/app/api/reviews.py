from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.review import ReviewItem
from backend.app.models.evaluation import Evaluation
from backend.app.models.document import Script
from backend.app.models.audit import AuditLog
from backend.app.schemas.evaluation import GovernanceActionRequest

router = APIRouter(prefix="/reviews", tags=["Review & Moderation"])


def _seed_reviews_if_empty(db: Session):
    if db.query(ReviewItem).count() > 0:
        return
    evals = db.query(Evaluation).limit(3).all()
    if not evals:
        return
    for idx, ev in enumerate(evals):
        orig = float(ev.total_score or 40.0)
        delta = 8.0 if idx == 0 else 2.5 if idx == 1 else 0.0
        rev = ReviewItem(
            evaluation_id=ev.id,
            reviewer_id=1,
            original_score=orig,
            moderated_score=orig + (delta * 0.5 if delta > 5 else 0.0),
            score_delta=delta,
            reason=(
                "Extreme Delta Alert (|E1 - E2| = 8.0m > 15%)"
                if idx == 0
                else "Statistical QA Sample (5% cohort)"
            ),
            status="pending" if idx == 0 else "approved",
            cycle="Moderation" if idx == 0 else "Primary",
        )
        db.add(rev)
    db.commit()


@router.get("")
def list_review_queue(db: Session = Depends(get_db)):
    _seed_reviews_if_empty(db)
    items = db.query(ReviewItem).order_by(ReviewItem.created_at.desc()).all()
    out = []
    for r in items:
        ev = db.query(Evaluation).filter(Evaluation.id == r.evaluation_id).first()
        sc = db.query(Script).filter(Script.id == ev.script_id).first() if ev else None
        out.append({
            "id": f"REV-{r.id}",
            "numericId": r.id,
            "scriptId": ev.script_id if ev else "ANON-UNKNOWN",
            "schedule": ev.schedule_code if ev else "#13952",
            "subject": sc.subject_code if sc else "24CS501",
            "evaluator": f"Evaluator #{ev.evaluator_id}" if ev else "Faculty",
            "originalScore": r.original_score,
            "maxScore": ev.max_score if ev else 70.0,
            "reason": r.reason or "Moderation queue review",
            "triggerType": "dual-eval-delta" if (r.score_delta or 0) >= 6 else "random-sample",
            "moderatedScore": r.moderated_score if r.moderated_score is not None else r.original_score,
            "scoreDelta": r.score_delta or 0.0,
            "status": r.status,
            "cycle": r.cycle,
            "at": r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else "Recently",
        })
    return out


def _resolve_review_item(review_id: str, db: Session) -> ReviewItem | None:
    clean = review_id.replace("REV-", "")
    if clean.isdigit():
        return db.query(ReviewItem).filter(ReviewItem.id == int(clean)).first()
    return None


@router.post("/{review_id}/approve")
def approve_review(review_id: str, req: GovernanceActionRequest, db: Session = Depends(get_db)):
    rev = _resolve_review_item(review_id, db)
    if rev:
        rev.status = "approved"
        rev.resolved_at = datetime.now(timezone.utc)
        ev = db.query(Evaluation).filter(Evaluation.id == rev.evaluation_id).first()
        if ev:
            ev.status = "completed"
            if rev.moderated_score is not None:
                ev.total_score = rev.moderated_score
            sc = db.query(Script).filter(Script.id == ev.script_id).first()
            if sc:
                sc.status = "completed"
                if rev.moderated_score is not None:
                    sc.current_score = rev.moderated_score

    AuditLog.append_entry(
        db,
        actor_name="Dr. Meera Krishnan",
        actor_role="reviewer",
        action="APPROVE_EVALUATION",
        entity_type="ReviewItem",
        entity_id=review_id,
        reason=req.reason or "Evaluation marks verified and approved by moderator",
    )
    db.commit()
    return {"status": "success", "message": f"Review {review_id} approved"}


@router.post("/{review_id}/request-correction")
def request_correction(review_id: str, req: GovernanceActionRequest, db: Session = Depends(get_db)):
    rev = _resolve_review_item(review_id, db)
    if rev:
        rev.status = "correction-requested"
        rev.reason = req.reason or rev.reason
        rev.resolved_at = datetime.now(timezone.utc)
        ev = db.query(Evaluation).filter(Evaluation.id == rev.evaluation_id).first()
        if ev:
            ev.status = "assigned"
            sc = db.query(Script).filter(Script.id == ev.script_id).first()
            if sc:
                sc.status = "partial"

    AuditLog.append_entry(
        db,
        actor_name="Dr. Meera Krishnan",
        actor_role="reviewer",
        action="REQUEST_CORRECTION",
        entity_type="ReviewItem",
        entity_id=review_id,
        reason=req.reason or "Sent back to faculty for mark revision",
    )
    db.commit()
    return {"status": "success", "message": f"Review {review_id} sent back for correction"}
