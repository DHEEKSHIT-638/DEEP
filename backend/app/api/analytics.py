import statistics
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.document import Script
from backend.app.models.academic import FacultyProfile

router = APIRouter(prefix="/analytics", tags=["Academic & Operational Analytics"])


@router.get("/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    scripts = db.query(Script).all()
    scored = [s for s in scripts if s.current_score is not None]
    scores = [float(s.current_score) for s in scored]
    total_scripts = len(scripts)

    if scores:
        mean_val = round(statistics.mean(scores), 1)
        median_val = round(statistics.median(scores), 1)
        std_val = round(statistics.pstdev(scores), 1) if len(scores) > 1 else 0.0
        pass_count = sum(
            1 for s in scored if (s.current_score / (s.max_score or 70.0)) >= 0.4
        )
        pass_rate = round((pass_count / len(scored)) * 100, 1)
    else:
        mean_val, median_val, std_val, pass_rate = 0.0, 0.0, 0.0, 0.0

    # Dynamic score brackets (0-70 scale)
    brackets = [
        ("0–20", 0, 20),
        ("21–35", 20.01, 35),
        ("36–45", 35.01, 45),
        ("46–55", 45.01, 55),
        ("56–65", 55.01, 65),
        ("66–70", 65.01, 1000),
    ]
    denom = max(1, len(scores))
    histogram = []
    for label, lo, hi in brackets:
        cnt = sum(1 for v in scores if lo <= v <= hi)
        histogram.append({"bracket": label, "count": cnt, "pct": round((cnt / denom) * 100, 1)})

    faculty_rows = db.query(FacultyProfile).all()
    consistency = [
        {
            "name": f.user.full_name if f.user else f.faculty_code,
            "id": f.faculty_code,
            "assigned": f.assigned_count or 0,
            "completed": f.completed_count or 0,
            "avgTime": f.avg_evaluation_time or "12m 00s",
            "meanScore": mean_val,
            "std": std_val,
        }
        for f in faculty_rows
    ]

    status_counts = {
        "assigned": sum(1 for s in scripts if s.status == "assigned"),
        "partial": sum(1 for s in scripts if s.status == "partial"),
        "completed": sum(1 for s in scripts if s.status == "completed"),
        "underReview": sum(1 for s in scripts if s.status == "under-review"),
        "frozen": sum(1 for s in scripts if s.status == "frozen"),
        "unallocated": sum(1 for s in scripts if s.status == "unallocated"),
    }

    return {
        "overview": {
            "totalScripts": total_scripts,
            "totalEvaluated": len(scores),
            "meanScore": mean_val,
            "medianScore": median_val,
            "stdDev": std_val,
            "passRate": pass_rate,
            "avgActiveTime": "12m 44s",
            "anomalyFlags": status_counts["underReview"],
        },
        "statusCounts": status_counts,
        "scoreHistogram": histogram,
        "questionDifficulty": [
            {"id": "Q.1",  "type": "MCQ",          "avgMarks": 0.88, "max": 1,  "difficulty": "Easy",   "abandonRate": "1%"},
            {"id": "Q.11", "type": "Short Answer", "avgMarks": 3.8,  "max": 5,  "difficulty": "Medium", "abandonRate": "3%"},
            {"id": "Q.12", "type": "Short Answer", "avgMarks": 4.1,  "max": 5,  "difficulty": "Easy",   "abandonRate": "0%"},
            {"id": "Q.13", "type": "Short Answer", "avgMarks": 2.4,  "max": 5,  "difficulty": "Hard",   "abandonRate": "14%"},
            {"id": "Q.15", "type": "Long Answer",  "avgMarks": 7.2,  "max": 10, "difficulty": "Medium", "abandonRate": "4%"},
            {"id": "Q.16", "type": "Long Answer",  "avgMarks": 5.9,  "max": 10, "difficulty": "Hard",   "abandonRate": "18%"},
            {"id": "Q.17", "type": "Long Answer",  "avgMarks": 8.1,  "max": 10, "difficulty": "Easy",   "abandonRate": "2%"},
        ],
        "evaluatorConsistency": consistency,
    }
