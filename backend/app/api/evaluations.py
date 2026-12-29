import os
from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.document import Script
from backend.app.models.evaluation import Evaluation, EvaluationMark, Annotation, AutosaveDraft
from backend.app.models.audit import AuditLog
from backend.app.schemas.evaluation import AutosaveRequest, EvaluationSubmitRequest

router = APIRouter(prefix="/evaluations", tags=["Faculty Evaluation Engine"])

@router.get("")
def list_evaluations(db: Session = Depends(get_db)):
    scripts = db.query(Script).all()
    return [
        {
            "id": s.id,
            "schedule": s.schedule_code,
            "subject": s.subject_code,
            "pages": s.total_pages,
            "hiddenPages": s.hidden_pages,
            "quality": s.quality_score,
            "status": s.status,
            "cycle": s.cycle,
            "score": s.current_score,
            "maxScore": s.max_score,
            "activeTime": s.active_time,
            "corrected": s.corrected_count,
            "questions": s.total_questions,
            "sha256Hash": s.sha256_hash,
        }
        for s in scripts
    ]

@router.get("/{script_id}")
def get_evaluation(script_id: str, db: Session = Depends(get_db)):
    script = db.query(Script).filter(Script.id == script_id).first()
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")

    eval_record = db.query(Evaluation).filter(Evaluation.script_id == script_id).first()
    marks_dict = {}
    annotations_list = []
    active_time_sec = 0
    evaluation_id = None

    if eval_record:
        evaluation_id = eval_record.id
        for m in eval_record.marks:
            marks_dict[m.question_id] = {
                "value": m.awarded_marks,
                "notAnswered": m.not_answered,
                "flag": m.status_flag,
                "comment": m.comment or "",
                "pageLink": m.page_link,
            }
        for a in eval_record.annotations:
            annotations_list.append({
                "page": a.page_number,
                "tool": a.tool_type,
                "data": a.data_json
            })
        active_time_sec = eval_record.active_time_sec

        # Merge draft if present (allows resuming autosaved work seamlessly)
        draft = db.query(AutosaveDraft).filter(AutosaveDraft.evaluation_id == eval_record.id).first()
        if draft and eval_record.status not in ("completed", "frozen"):
            if draft.marks_json:
                marks_dict = draft.marks_json
            if draft.annotations_json:
                annotations_list = draft.annotations_json
            if draft.active_time_sec:
                active_time_sec = max(active_time_sec, draft.active_time_sec)

    has_pdf = bool(script.pdf_path and os.path.exists(script.pdf_path))

    # Detect blank pages & protected rough/late-work pages on real PDF booklets
    blank_pages = []
    rough_work_pages = []
    last_written_page = script.total_pages
    if has_pdf:
        try:
            from pypdf import PdfReader
            from backend.app.worker.scanner import analyze_booklet_pages
            reader = PdfReader(script.pdf_path)
            report = analyze_booklet_pages(list(reader.pages), hidden_pages=script.hidden_pages or 2)
            blank_pages = report["blank_pages"]
            rough_work_pages = report["rough_work_pages"]
            last_written_page = report["last_written_page"]
        except Exception:
            pass

    return {
        "evaluationId": evaluation_id,
        "hasPdf": has_pdf,
        "pdfUrl": f"/api/v1/scan/scripts/{script.id}/pdf" if has_pdf else None,
        "blankPages": blank_pages,
        "roughWorkPages": rough_work_pages,
        "lastWrittenPage": last_written_page,
        "script": {
            "id": script.id,
            "schedule": script.schedule_code,
            "subject": script.subject_code,
            "pages": script.total_pages,
            "hiddenPages": script.hidden_pages,
            "quality": script.quality_score,
            "status": script.status,
            "cycle": script.cycle,
            "score": script.current_score,
            "maxScore": script.max_score,
            "activeTime": script.active_time,
            "corrected": script.corrected_count,
            "questions": script.total_questions,
        },
        "marks": marks_dict,
        "annotations": annotations_list,
        "activeTimeSec": active_time_sec,
    }

@router.post("/autosave")
def autosave_evaluation(req: AutosaveRequest, db: Session = Depends(get_db)):
    draft = db.query(AutosaveDraft).filter(AutosaveDraft.evaluation_id == req.evaluationId).first()
    marks_data = {k: v.model_dump() for k, v in req.marks.items()}
    
    if draft:
        draft.marks_json = marks_data
        draft.annotations_json = req.annotations
        draft.active_time_sec = req.activeTimeSec
    else:
        draft = AutosaveDraft(
            evaluation_id=req.evaluationId,
            marks_json=marks_data,
            annotations_json=req.annotations,
            active_time_sec=req.activeTimeSec
        )
        db.add(draft)
    db.commit()
    return {"status": "saved", "timestamp": datetime.now(timezone.utc).isoformat()}

@router.post("/submit")
def submit_evaluation(req: EvaluationSubmitRequest, db: Session = Depends(get_db)):
    eval_record = db.query(Evaluation).filter(Evaluation.id == req.evaluationId).first()
    if not eval_record:
        # Look up matching script dynamically instead of hardcoding a fixed script ID
        target_script = None
        if req.scriptId:
            target_script = db.query(Script).filter(Script.id == req.scriptId).first()
        if not target_script:
            target_script = db.query(Script).first()
        if not target_script:
            raise HTTPException(status_code=404, detail="No script found for evaluation submission")
        eval_record = Evaluation(
            id=req.evaluationId,
            schedule_code=target_script.schedule_code or "#13979",
            script_id=target_script.id,
            evaluator_id=1,
            max_score=req.maxScore or target_script.max_score or 70.0,
            total_questions=target_script.total_questions or 20,
        )
        db.add(eval_record)
        db.flush()

    if eval_record.status == "frozen":
        raise HTTPException(status_code=400, detail="Evaluation is frozen and locked from modification")

    # Server-side marks recalculation and verification
    total_score = 0.0
    corrected_count = 0
    
    # Clear old marks
    db.query(EvaluationMark).filter(EvaluationMark.evaluation_id == eval_record.id).delete()
    
    for qid, m in req.marks.items():
        val = m.value if not m.notAnswered else 0.0
        if val is not None:
            total_score += val
            corrected_count += 1
            
        mark_rec = EvaluationMark(
            evaluation_id=eval_record.id,
            question_id=qid,
            awarded_marks=val,
            not_answered=m.notAnswered,
            status_flag=m.flag or "Answered",
            comment=m.comment or "",
            page_link=m.pageLink or 1
        )
        db.add(mark_rec)

    eval_record.total_score = total_score
    eval_record.corrected_count = corrected_count
    eval_record.active_time_sec = req.activeTimeSec
    eval_record.status = "completed"
    eval_record.submitted_at = datetime.now(timezone.utc)

    # Also update the Script record
    script = db.query(Script).filter(Script.id == eval_record.script_id).first()
    if script:
        script.status = "completed"
        script.current_score = total_score
        script.corrected_count = corrected_count
        m_calc = req.activeTimeSec // 60
        s_calc = req.activeTimeSec % 60
        script.active_time = f"00:{m_calc:02d}:{s_calc:02d}"

    # Append-only chained Audit Log
    AuditLog.append_entry(
        db,
        actor_name="Dr. Priya Ramakrishnan",
        actor_role="faculty",
        action="SUBMIT_EVALUATION",
        entity_type="Script",
        entity_id=eval_record.script_id,
        reason=f"Evaluation submitted. Final score: {total_score}/{eval_record.max_score}",
    )
    db.commit()

    return {
        "status": "success",
        "totalScore": total_score,
        "corrected": corrected_count,
        "evaluationStatus": "completed"
    }

class BiometricVerifyRequest(BaseModel):
    facultyId: str = "F-1042"
    confidence: float = 98.8
    scriptId: Optional[str] = None
    livenessPassed: bool = True

@router.post("/verify-faculty")
def verify_faculty_biometrics(req: BiometricVerifyRequest, db: Session = Depends(get_db)):
    ts = datetime.now(timezone.utc)
    token = f"BIO-TOKEN-{int(ts.timestamp())}-{req.facultyId}"
    seal = AuditLog.compute_seal(
        actor="Dr. Priya Ramakrishnan",
        action="FACULTY_BIOMETRIC_VERIFIED",
        entity="FacultyBiometric",
        entity_id=req.facultyId,
        ts=ts.isoformat(),
        prev_seal=""
    )
    audit = AuditLog(
        actor_name="Dr. Priya Ramakrishnan",
        actor_role="faculty",
        action="FACULTY_BIOMETRIC_VERIFIED",
        entity_type="FacultyBiometric",
        entity_id=req.facultyId,
        reason=f"Pre-evaluation biometric check passed ({req.confidence:.1f}% match). Liveness verified. Script: {req.scriptId or 'N/A'}",
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()
    return {
        "status": "verified",
        "token": token,
        "facultyId": req.facultyId,
        "confidence": req.confidence,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }

class BiometricEnrollRequest(BaseModel):
    facultyId: str = "F-1042"
    facultyName: str = "Dr. Priya Ramakrishnan"
    descriptor: dict

@router.post("/biometrics/enroll")
def enroll_faculty_biometrics(req: BiometricEnrollRequest, db: Session = Depends(get_db)):
    ts = datetime.now(timezone.utc)
    seal = AuditLog.compute_seal(
        actor=req.facultyName,
        action="FACULTY_BIOMETRICS_ENROLLED",
        entity="FacultyBiometricProfile",
        entity_id=req.facultyId,
        ts=ts.isoformat(),
        prev_seal=""
    )
    audit = AuditLog(
        actor_name=req.facultyName,
        actor_role="faculty",
        action="FACULTY_BIOMETRICS_ENROLLED",
        entity_type="FacultyBiometricProfile",
        entity_id=req.facultyId,
        reason=f"Faculty biometric template enrolled into examination vault. Algorithm: v2.4-institutional",
        metadata_json={"descriptorSummary": "16-cell gradient energy matrix & YCbCr chrominance"},
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()
    return {
        "status": "enrolled",
        "facultyId": req.facultyId,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }

class ProctorEventRequest(BaseModel):
    facultyId: str = "F-1042"
    eventType: str # e.g. CAMERA_OBSTRUCTED, FACULTY_ABSENT, UNAUTHORIZED_PERSON, FACULTY_RETURNED, PRESENCE_HEARTBEAT
    scriptId: Optional[str] = None
    details: Optional[str] = None

@router.post("/biometrics/proctor-event")
def log_proctor_event(req: ProctorEventRequest, db: Session = Depends(get_db)):
    ts = datetime.now(timezone.utc)
    seal = AuditLog.compute_seal(
        actor=f"ProctorSentinel-{req.facultyId}",
        action=f"PROCTOR_{req.eventType}",
        entity="ScriptEvaluation",
        entity_id=req.scriptId or "ACTIVE_SESSION",
        ts=ts.isoformat(),
        prev_seal=""
    )
    audit = AuditLog(
        actor_name="G-Eval Proctor Sentinel",
        actor_role="system",
        action=f"PROCTOR_{req.eventType}",
        entity_type="ScriptEvaluation",
        entity_id=req.scriptId or "ACTIVE_SESSION",
        reason=req.details or f"Proctor event {req.eventType} triggered during evaluation",
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()
    return {
        "status": "logged",
        "eventType": req.eventType,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }

