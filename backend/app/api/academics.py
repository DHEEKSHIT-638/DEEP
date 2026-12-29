from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.academic import Department, Subject, FacultyProfile
from backend.app.models.exam import QuestionPaper, Section, Question

router = APIRouter(prefix="/academics", tags=["Academics & Question Papers"])

@router.get("/departments")
def get_departments(db: Session = Depends(get_db)):
    depts = db.query(Department).all()
    return [{"code": d.code, "name": d.name, "head": d.head} for d in depts]

@router.get("/subjects")
def get_subjects(db: Session = Depends(get_db)):
    subs = db.query(Subject).all()
    return [
        {
            "code": s.code,
            "name": s.name,
            "dept": s.dept_code,
            "semester": s.semester,
            "credits": s.credits,
            "eligible": s.eligible_evaluators,
            "tag": s.tag,
        }
        for s in subs
    ]

@router.get("/faculty")
def get_faculty(db: Session = Depends(get_db)):
    facs = db.query(FacultyProfile).all()
    return [
        {
            "id": f.faculty_code,
            "name": f.user.full_name if f.user else "Faculty Member",
            "dept": f.dept_code,
            "subjects": f.subjects,
            "capacity": f.capacity,
            "assigned": f.assigned_count,
            "completed": f.completed_count,
            "avgTime": f.avg_evaluation_time,
            "rate": f.completion_rate,
            "availability": f.availability,
        }
        for f in facs
    ]

@router.get("/question-paper/{subject_code}")
def get_question_paper(subject_code: str, db: Session = Depends(get_db)):
    qp = db.query(QuestionPaper).filter(QuestionPaper.subject_code == subject_code).first()
    if not qp:
        # Fallback query default or return structured standard template
        qp = db.query(QuestionPaper).first()
    if not qp:
        raise HTTPException(status_code=404, detail=f"Question paper for subject '{subject_code}' not found")

    subject_rec = db.query(Subject).filter(Subject.code == qp.subject_code).first()
    subject_name = subject_rec.name if subject_rec else qp.subject_code

    sections_data = []
    for s in qp.sections:
        q_data = []
        for q in s.questions:
            q_dict = {
                "id": q.id,
                "code": q.question_code,
                "prompt": q.prompt,
                "max": q.max_marks,
                "step": q.mark_step,
                "type": q.question_type,
                "bloom": q.bloom,
                "co": q.co,
            }
            if q.options:
                q_dict["options"] = q.options
            if q.answer_idx is not None:
                q_dict["answerIdx"] = q.answer_idx
            q_data.append(q_dict)

        sections_data.append({
            "code": s.section_code,
            "name": s.name,
            "maxMarks": s.max_marks,
            "questions": q_data
        })

    return {
        "subject": qp.subject_code,
        "subjectName": subject_name,
        "exam": "End Semester Examination · Nov 2025",
        "totalMarks": qp.total_marks,
        "duration": qp.duration,
        "sections": sections_data
    }
