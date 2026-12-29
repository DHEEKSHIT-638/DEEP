from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    schedule_code = Column(String(30), ForeignKey("evaluation_schedules.code"), nullable=False)
    script_id = Column(String(50), ForeignKey("scripts.id"), nullable=False)
    evaluator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(30), default="assigned")  # assigned, in-progress, partial, completed, under-review, frozen, published
    active_time_sec = Column(Integer, default=0)
    total_score = Column(Float, default=0.0)
    max_score = Column(Float, default=70.0)
    corrected_count = Column(Integer, default=0)
    total_questions = Column(Integer, default=20)
    submitted_at = Column(DateTime, nullable=True)
    frozen_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    script = relationship("Script", back_populates="evaluations")
    marks = relationship("EvaluationMark", back_populates="evaluation", cascade="all, delete-orphan")
    annotations = relationship("Annotation", back_populates="evaluation", cascade="all, delete-orphan")

class EvaluationMark(Base):
    __tablename__ = "evaluation_marks"

    id = Column(Integer, primary_key=True, index=True)
    evaluation_id = Column(Integer, ForeignKey("evaluations.id"), nullable=False)
    question_id = Column(String(20), nullable=False)  # Q1, Q11...
    awarded_marks = Column(Float, nullable=True)
    not_answered = Column(Boolean, default=False)
    status_flag = Column(String(30), default="Answered")  # Answered, Not Answered, For Review
    comment = Column(Text, nullable=True)
    page_link = Column(Integer, default=1)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    evaluation = relationship("Evaluation", back_populates="marks")

class Annotation(Base):
    __tablename__ = "annotations"

    id = Column(Integer, primary_key=True, index=True)
    evaluation_id = Column(Integer, ForeignKey("evaluations.id"), nullable=False)
    page_number = Column(Integer, nullable=False)
    tool_type = Column(String(30), default="pen")  # pen, highlighter, tick, cross, remark
    data_json = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    evaluation = relationship("Evaluation", back_populates="annotations")

class AutosaveDraft(Base):
    __tablename__ = "autosave_drafts"

    id = Column(Integer, primary_key=True, index=True)
    evaluation_id = Column(Integer, ForeignKey("evaluations.id"), unique=True, nullable=False)
    marks_json = Column(JSON, default=dict)
    annotations_json = Column(JSON, default=list)
    active_time_sec = Column(Integer, default=0)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
