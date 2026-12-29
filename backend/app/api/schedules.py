import math
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.allocation import EvaluationSchedule
from backend.app.models.academic import FacultyProfile, Subject
from backend.app.models.document import Script
from backend.app.models.evaluation import Evaluation
from backend.app.models.audit import AuditLog

router = APIRouter(prefix="/schedules", tags=["Evaluation Schedules & Allocation Engine"])

class ScriptReassignRequest(BaseModel):
    script_ids: List[str]
    from_faculty_code: str
    to_faculty_code: str
    reason: str
    authorized_by: Optional[str] = "Exam Controller (Admin)"

class AllocationSimulateRequest(BaseModel):
    subject_code: str = "24CS501"
    script_ids: List[str]
    mode: str = "capacity"  # 'equal' | 'capacity' | 'weighted' | 'deadline' | 'ai'

class AllocationCommitRequest(BaseModel):
    subject_code: str = "24CS501"
    allocations: Dict[str, List[str]]  # { faculty_code: [script_id, ...] }
    mode: str = "capacity"
    authorized_by: Optional[str] = "Exam Controller (Admin)"

@router.get("")
def list_schedules(db: Session = Depends(get_db)):
    schedules = db.query(EvaluationSchedule).all()
    return [
        {
            "code": s.code,
            "subject": s.subject_code,
            "subjectName": s.subject_name,
            "exam": s.exam_title,
            "faculty": s.faculty_code,
            "facultyName": s.faculty_name,
            "cycle": s.cycle,
            "type": s.exam_type,
            "session": s.session,
            "assigned": s.assigned_count,
            "completed": s.completed_count,
            "partial": s.partial_count,
            "pending": s.pending_count,
            "startAt": s.start_at.strftime("%Y-%m-%d %H:%M") if s.start_at else "",
            "closeAt": s.close_at.strftime("%Y-%m-%d %H:%M") if s.close_at else "",
            "countdownMs": s.countdown_ms,
            "status": s.status,
        }
        for s in schedules
    ]

@router.get("/unallocated-scripts")
def list_unallocated_scripts(subject_code: Optional[str] = None, db: Session = Depends(get_db)):
    """Returns all answer scripts ready for allocation."""
    query = db.query(Script).filter((Script.status == "unallocated") | (Script.schedule_code == None))
    if subject_code:
        query = query.filter(Script.subject_code == subject_code)
    
    scripts = query.all()
    return [
        {
            "id": s.id,
            "subject": s.subject_code,
            "pages": s.total_pages,
            "hiddenPages": s.hidden_pages,
            "quality": s.quality_score,
            "cycle": s.cycle,
            "status": s.status,
            "scanned": s.created_at.strftime("%Y-%m-%d %H:%M") if s.created_at else "Recently",
            "sha256": s.sha256_hash or "",
        }
        for s in scripts
    ]

@router.post("/simulate-allocation")
def simulate_allocation(req: AllocationSimulateRequest, db: Session = Depends(get_db)):
    """
    Simulates paper allocation across eligible faculty according to the selected mode:
    - 'equal': Equal division
    - 'capacity': Proportional to remaining capacity (capacity - assigned)
    - 'weighted': Weighted by historical completion rate and capacity
    - 'deadline': Prioritizes evaluators with lower pending urgent workload
    - 'ai': Multi-objective optimization balancing capacity, velocity, accuracy, and deadline risk
    """
    total_scripts = len(req.script_ids)
    
    # Query eligible faculty for the given subject
    all_fac = db.query(FacultyProfile).all()
    eligible = [f for f in all_fac if req.subject_code in (f.subjects or [])]
    if not eligible:
        eligible = all_fac[:3]  # fallback
    
    k = len(eligible)
    if k == 0 or total_scripts == 0:
        return {"mode": req.mode, "total_scripts": total_scripts, "allocations": []}

    allocated_counts = [0] * k

    if req.mode == "equal":
        base = total_scripts // k
        rem = total_scripts % k
        for i in range(k):
            allocated_counts[i] = base + (1 if i < rem else 0)

    elif req.mode == "capacity":
        free_caps = [max(0, f.capacity - (f.assigned_count or 0)) for f in eligible]
        total_free = sum(free_caps)
        if total_free == 0:
            base = total_scripts // k
            rem = total_scripts % k
            for i in range(k):
                allocated_counts[i] = base + (1 if i < rem else 0)
        else:
            raw_shares = [total_scripts * (fc / total_free) for fc in free_caps]
            allocated_counts = [math.floor(rs) for rs in raw_shares]
            remainder = total_scripts - sum(allocated_counts)
            
            # Distribute remainder by highest fractional share
            fractional = sorted(range(k), key=lambda idx: raw_shares[idx] - allocated_counts[idx], reverse=True)
            for i in range(remainder):
                allocated_counts[fractional[i % k]] += 1

    elif req.mode == "weighted":
        # Weights combine completion rate and capacity
        weights = [
            (f.completion_rate or 0.85) * max(1, f.capacity - (f.assigned_count or 0))
            for f in eligible
        ]
        total_w = sum(weights)
        raw_shares = [total_scripts * (w / total_w) for w in weights]
        allocated_counts = [math.floor(rs) for rs in raw_shares]
        remainder = total_scripts - sum(allocated_counts)
        fractional = sorted(range(k), key=lambda idx: raw_shares[idx] - allocated_counts[idx], reverse=True)
        for i in range(remainder):
            allocated_counts[fractional[i % k]] += 1

    elif req.mode == "deadline":
        # Evaluators with higher current load ratio (assigned/capacity) are penalized
        urgency_scores = [
            max(0.1, 1.0 - ((f.assigned_count or 0) / max(1, f.capacity)))
            for f in eligible
        ]
        total_u = sum(urgency_scores)
        raw_shares = [total_scripts * (u / total_u) for u in urgency_scores]
        allocated_counts = [math.floor(rs) for rs in raw_shares]
        remainder = total_scripts - sum(allocated_counts)
        fractional = sorted(range(k), key=lambda idx: raw_shares[idx] - allocated_counts[idx], reverse=True)
        for i in range(remainder):
            allocated_counts[fractional[i % k]] += 1

    elif req.mode == "ai":
        # Multi-objective optimization: capacity (0.4) + accuracy/rate (0.35) + velocity (0.25)
        max_free = max(1, max(max(0, f.capacity - (f.assigned_count or 0)) for f in eligible))
        ai_scores = []
        for f in eligible:
            free = max(0, f.capacity - (f.assigned_count or 0))
            cap_norm = free / max_free
            rate_norm = f.completion_rate or 0.85
            # Parse average minutes from string e.g. "12m 40s"
            avg_min = 12.0
            if f.avg_evaluation_time and "m" in f.avg_evaluation_time:
                try:
                    avg_min = float(f.avg_evaluation_time.split("m")[0].strip())
                except Exception:
                    pass
            vel_norm = min(1.0, 15.0 / max(1.0, avg_min))
            score = (0.40 * cap_norm) + (0.35 * rate_norm) + (0.25 * vel_norm)
            ai_scores.append(score)

        total_ai = sum(ai_scores)
        raw_shares = [total_scripts * (s / total_ai) for s in ai_scores]
        allocated_counts = [math.floor(rs) for rs in raw_shares]
        remainder = total_scripts - sum(allocated_counts)
        fractional = sorted(range(k), key=lambda idx: raw_shares[idx] - allocated_counts[idx], reverse=True)
        for i in range(remainder):
            allocated_counts[fractional[i % k]] += 1

    # Map script_ids to faculty
    results = []
    script_idx = 0
    for i, f in enumerate(eligible):
        cnt = allocated_counts[i]
        assigned_slice = req.script_ids[script_idx : script_idx + cnt]
        script_idx += cnt
        free_cap = max(0, f.capacity - (f.assigned_count or 0))

        # Generate contextual rationale
        if req.mode == "equal":
            rationale = f"Equal distribution ({cnt} scripts assigned) across {k} eligible faculty members."
        elif req.mode == "capacity":
            rationale = f"Proportional allocation based on +{free_cap} free capacity out of {f.capacity} max quota."
        elif req.mode == "weighted":
            rationale = f"Prioritized by historical evaluation completion rate ({int((f.completion_rate or 0.85)*100)}%) and capacity."
        elif req.mode == "deadline":
            rationale = f"Workload balanced against imminent SLA deadlines; current backlog: {f.assigned_count}/{f.capacity} scripts."
        else:
            if cnt == max(allocated_counts):
                rationale = f"AI Optimal Pick: Best balance of available quota (+{free_cap}), {int((f.completion_rate or 0.85)*100)}% accuracy, and {f.avg_evaluation_time} velocity."
            else:
                rationale = f"AI Safeguard: Moderate quota to preserve turnaround buffer and prevent deadline breach."

        results.append({
            "faculty_code": f.faculty_code,
            "faculty_name": f.user.full_name if f.user else f.faculty_code,
            "dept": f.dept_code,
            "current_load": f.assigned_count or 0,
            "capacity": f.capacity,
            "allocated_count": cnt,
            "new_load": (f.assigned_count or 0) + cnt,
            "free_remaining": max(0, free_cap - cnt),
            "rate": f.completion_rate or 0.85,
            "avg_time": f.avg_evaluation_time or "12m 00s",
            "script_ids": assigned_slice,
            "ai_rationale": rationale,
        })

    return {
        "mode": req.mode,
        "total_scripts": total_scripts,
        "allocations": results,
    }

@router.post("/commit-allocation", status_code=status.HTTP_200_OK)
def commit_allocation(req: AllocationCommitRequest, db: Session = Depends(get_db)):
    """
    Commits paper allocation to the database:
    - Updates scripts from 'unallocated' to 'assigned'.
    - Associates scripts with the target faculty's EvaluationSchedule.
    - Creates Evaluation records for the evaluator.
    - Increments faculty assigned counts and schedule pending/assigned counts.
    - Writes an immutable SHA-256 sealed AuditLog.
    """
    total_assigned = sum(len(s_ids) for s_ids in req.allocations.values())
    if total_assigned == 0:
        raise HTTPException(status_code=400, detail="No scripts provided for allocation.")

    subject = db.query(Subject).filter(Subject.code == req.subject_code).first()
    sub_name = subject.name if subject else "Operating Systems"
    all_assigned_ids: List[str] = []

    for fac_code, s_ids in req.allocations.items():
        if not s_ids:
            continue

        fac = db.query(FacultyProfile).filter(FacultyProfile.faculty_code == fac_code).first()
        if not fac:
            continue

        # Find or create schedule for this faculty member
        schedule = db.query(EvaluationSchedule).filter(
            EvaluationSchedule.faculty_code == fac_code,
            EvaluationSchedule.subject_code == req.subject_code
        ).first()

        now = datetime.now(timezone.utc)
        if not schedule:
            schedule_code = f"#{13980 + abs(hash(fac_code + req.subject_code)) % 900}"
            schedule = EvaluationSchedule(
                code=schedule_code,
                subject_code=req.subject_code,
                subject_name=sub_name,
                exam_title="End Semester Examination · Nov 2025",
                faculty_code=fac.faculty_code,
                faculty_name=fac.user.full_name if fac.user else fac.faculty_code,
                cycle="Primary",
                exam_type="Regular",
                session="FN",
                assigned_count=0,
                completed_count=0,
                partial_count=0,
                pending_count=0,
                start_at=now,
                close_at=now + timedelta(days=5),
                countdown_ms=5 * 24 * 3600 * 1000,
                status="in-progress"
            )
            db.add(schedule)
            db.flush()

        # Update scripts and create evaluations
        for sid in s_ids:
            sc = db.query(Script).filter(Script.id == sid).first()
            if not sc:
                continue

            sc.status = "assigned"
            sc.schedule_code = schedule.code

            # Check if Evaluation already exists or create new
            ev = db.query(Evaluation).filter(Evaluation.script_id == sid).first()
            if ev:
                ev.schedule_code = schedule.code
                ev.evaluator_id = fac.user_id
                ev.status = "assigned"
            else:
                ev = Evaluation(
                    schedule_code=schedule.code,
                    script_id=sid,
                    evaluator_id=fac.user_id,
                    status="assigned",
                    max_score=sc.max_score or 70.0,
                    total_questions=sc.total_questions or 20
                )
                db.add(ev)

            all_assigned_ids.append(sid)

        # Update metrics on faculty and schedule
        count = len(s_ids)
        fac.assigned_count = (fac.assigned_count or 0) + count
        schedule.assigned_count = (schedule.assigned_count or 0) + count
        schedule.pending_count = (schedule.pending_count or 0) + count

    # Cryptographic Audit Seal
    ts = datetime.now(timezone.utc)
    seal = AuditLog.compute_seal(
        actor=req.authorized_by or "Exam Controller",
        action="SCRIPTS_ALLOCATION_COMMITTED",
        entity="ScriptBatch",
        entity_id=",".join(all_assigned_ids),
        ts=ts.isoformat(),
        prev_seal=""
    )

    audit = AuditLog(
        actor_name=req.authorized_by or "Exam Controller",
        actor_role="Exam Controller",
        action="SCRIPTS_ALLOCATION_COMMITTED",
        entity_type="ScriptBatch",
        entity_id=",".join(all_assigned_ids),
        reason=f"Committed {len(all_assigned_ids)} scripts using {req.mode.upper()} allocation mode.",
        metadata_json={
            "mode": req.mode,
            "subject_code": req.subject_code,
            "total_assigned": len(all_assigned_ids),
            "allocations": {f_code: len(s_list) for f_code, s_list in req.allocations.items()}
        },
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "message": f"Successfully committed allocation of {len(all_assigned_ids)} scripts across faculty.",
        "assigned_count": len(all_assigned_ids),
        "assigned_script_ids": all_assigned_ids,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }

@router.post("/reassign", status_code=status.HTTP_200_OK)
def reassign_scripts(req: ScriptReassignRequest, db: Session = Depends(get_db)):
    """
    Emergency Script Re-allocation & Evaluator Substitution.
    Transfers pending scripts from an unavailable evaluator to a recipient faculty member.
    Fully reassigns scripts, updates evaluations, balances schedules, and writes cryptographic audit log.
    """
    if not req.script_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one script ID must be provided for re-assignment."
        )

    if not req.reason or len(req.reason.strip()) < 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A substantive administrative justification (reason >= 5 chars) is mandatory."
        )

    if req.from_faculty_code == req.to_faculty_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Source and target faculty must be different."
        )

    # Verify recipient faculty
    to_fac = db.query(FacultyProfile).filter(FacultyProfile.faculty_code == req.to_faculty_code).first()
    if not to_fac:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Target evaluator '{req.to_faculty_code}' not found in faculty directory."
        )

    from_fac = db.query(FacultyProfile).filter(FacultyProfile.faculty_code == req.from_faculty_code).first()
    transfer_count = len(req.script_ids)

    # Fetch scripts to transfer
    db_scripts = db.query(Script).filter(Script.id.in_(req.script_ids)).all()
    if not db_scripts:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="None of the specified script IDs were found."
        )

    first_script = db_scripts[0]
    subject_code = first_script.subject_code

    # Locate or create recipient faculty's schedule for this subject
    to_schedule = db.query(EvaluationSchedule).filter(
        EvaluationSchedule.faculty_code == req.to_faculty_code,
        EvaluationSchedule.subject_code == subject_code
    ).first()

    now = datetime.now(timezone.utc)
    if not to_schedule:
        subject = db.query(Subject).filter(Subject.code == subject_code).first()
        sub_name = subject.name if subject else "Operating Systems"
        to_schedule = EvaluationSchedule(
            code=f"#{13980 + abs(hash(req.to_faculty_code + subject_code)) % 900}",
            subject_code=subject_code,
            subject_name=sub_name,
            exam_title="End Semester Examination · Nov 2025",
            faculty_code=to_fac.faculty_code,
            faculty_name=to_fac.user.full_name if to_fac.user else to_fac.faculty_code,
            cycle="Primary",
            exam_type="Regular",
            session="FN",
            assigned_count=0,
            completed_count=0,
            partial_count=0,
            pending_count=0,
            start_at=now,
            close_at=now + timedelta(days=5),
            countdown_ms=5 * 24 * 3600 * 1000,
            status="in-progress"
        )
        db.add(to_schedule)
        db.flush()

    # Find source schedule to deduct counts
    from_schedule = None
    if first_script.schedule_code:
        from_schedule = db.query(EvaluationSchedule).filter(EvaluationSchedule.code == first_script.schedule_code).first()

    for sc in db_scripts:
        if sc.status in ["completed", "frozen", "published"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot reassign script '{sc.id}' because it is already in '{sc.status}' status."
            )
        sc.status = "assigned"
        sc.schedule_code = to_schedule.code

        # Transfer Evaluation record to new evaluator
        ev = db.query(Evaluation).filter(Evaluation.script_id == sc.id).first()
        if ev:
            ev.evaluator_id = to_fac.user_id
            ev.schedule_code = to_schedule.code
            ev.status = "assigned"
        else:
            ev = Evaluation(
                schedule_code=to_schedule.code,
                script_id=sc.id,
                evaluator_id=to_fac.user_id,
                status="assigned",
                max_score=sc.max_score or 70.0,
                total_questions=sc.total_questions or 20
            )
            db.add(ev)

    # Balance counts
    to_fac.assigned_count = (to_fac.assigned_count or 0) + transfer_count
    to_schedule.assigned_count = (to_schedule.assigned_count or 0) + transfer_count
    to_schedule.pending_count = (to_schedule.pending_count or 0) + transfer_count

    if from_fac:
        from_fac.assigned_count = max(0, (from_fac.assigned_count or 0) - transfer_count)

    if from_schedule:
        from_schedule.assigned_count = max(0, (from_schedule.assigned_count or 0) - transfer_count)
        from_schedule.pending_count = max(0, (from_schedule.pending_count or 0) - transfer_count)

    # Compute cryptographic audit seal
    ts = datetime.now(timezone.utc)
    seal = AuditLog.compute_seal(
        actor=req.authorized_by or "Exam Controller",
        action="SCRIPT_REALLOCATION_AUTHORIZED",
        entity="ScriptBatch",
        entity_id=",".join(req.script_ids),
        ts=ts.isoformat(),
        prev_seal=""
    )

    audit = AuditLog(
        actor_name=req.authorized_by or "Exam Controller",
        actor_role="Exam Controller",
        action="SCRIPT_REALLOCATION_AUTHORIZED",
        entity_type="ScriptBatch",
        entity_id=",".join(req.script_ids),
        reason=req.reason,
        metadata_json={
            "from_faculty": req.from_faculty_code,
            "to_faculty": req.to_faculty_code,
            "to_faculty_name": to_fac.user.full_name if to_fac.user else to_fac.faculty_code,
            "to_schedule": to_schedule.code,
            "scripts_count": transfer_count,
            "script_ids": req.script_ids,
        },
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "message": f"Successfully reallocated {transfer_count} script(s) from {req.from_faculty_code} to {req.to_faculty_code}.",
        "reassigned_count": transfer_count,
        "script_ids": req.script_ids,
        "from_faculty": req.from_faculty_code,
        "to_faculty": req.to_faculty_code,
        "to_schedule": to_schedule.code,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }

class CreateInternalExamRequest(BaseModel):
    subject_code: str = "24CS501"
    exam_title: str = "Continuous Internal Assessment (CIA-1)"
    total_marks: float = 25.0
    scripts_count: int = 25
    faculty_code: str = "F-1042"
    category: str = "Quiz"

@router.post("/create-internal")
def create_internal_exam(req: CreateInternalExamRequest, db: Session = Depends(get_db)):
    import random
    code = f"#INT-{random.randint(1000, 9999)}"
    sub = db.query(Subject).filter(Subject.code == req.subject_code).first()
    sub_name = sub.name if sub else "Operating Systems"
    
    fac = db.query(FacultyProfile).filter(FacultyProfile.faculty_code == req.faculty_code).first()
    fac_name = fac.user.full_name if (fac and fac.user) else "Dr. Priya Ramakrishnan"
    
    ts = datetime.now(timezone.utc)
    new_sch = EvaluationSchedule(
        code=code,
        subject_code=req.subject_code,
        subject_name=sub_name,
        exam_title=f"{req.exam_title} (GITAM 25M CIA)",
        faculty_code=req.faculty_code,
        faculty_name=fac_name,
        cycle="Internal CIA",
        exam_type=req.category,
        session="Regular",
        assigned_count=req.scripts_count,
        completed_count=0,
        partial_count=0,
        pending_count=req.scripts_count,
        start_at=ts,
        close_at=ts + timedelta(days=7),
        countdown_ms=7 * 24 * 3600 * 1000,
        status="in-progress"
    )
    db.add(new_sch)

    seal = AuditLog.compute_seal(
        actor=fac_name,
        action="INTERNAL_EXAM_CREATED",
        entity="EvaluationSchedule",
        entity_id=code,
        ts=ts.isoformat(),
        prev_seal=""
    )
    audit = AuditLog(
        actor_name=fac_name,
        actor_role="faculty",
        action="INTERNAL_EXAM_CREATED",
        entity_type="EvaluationSchedule",
        entity_id=code,
        reason=f"Faculty created Continuous Internal Assessment: {req.exam_title} ({req.total_marks} Marks). {req.scripts_count} scripts.",
        sha256_seal=seal,
        timestamp=ts
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "scheduleCode": code,
        "examTitle": req.exam_title,
        "totalMarks": req.total_marks,
        "scriptsCount": req.scripts_count,
        "sha256_seal": seal,
        "timestamp": ts.isoformat()
    }
