from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, BigInteger
from backend.app.core.database import Base

class EvaluationSchedule(Base):
    __tablename__ = "evaluation_schedules"

    code = Column(String(30), primary_key=True)  # e.g. #13979
    subject_code = Column(String(20), ForeignKey("subjects.code"), nullable=False)
    subject_name = Column(String(100), nullable=False)
    exam_title = Column(String(150), nullable=False)
    faculty_code = Column(String(20), ForeignKey("faculty_profiles.faculty_code"), nullable=False)
    faculty_name = Column(String(100), nullable=False)
    cycle = Column(String(30), default="Primary")  # Primary, Moderation, Revaluation
    exam_type = Column(String(30), default="Regular")  # Regular, Supplementary
    session = Column(String(10), default="FN")  # FN, AN
    assigned_count = Column(Integer, default=0)
    completed_count = Column(Integer, default=0)
    partial_count = Column(Integer, default=0)
    pending_count = Column(Integer, default=0)
    start_at = Column(DateTime, nullable=False)
    close_at = Column(DateTime, nullable=False)
    countdown_ms = Column(BigInteger, default=0)
    status = Column(String(30), default="in-progress")  # not-started, in-progress, completed, overdue, closed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
