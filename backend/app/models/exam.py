from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Examination(Base):
    __tablename__ = "examinations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    term = Column(String(50), default="Odd Semester · AY 2025–26")
    exam_type = Column(String(30), default="Regular")  # Regular / Supplementary
    session = Column(String(10), default="FN")  # FN / AN
    status = Column(String(30), default="Active")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class QuestionPaper(Base):
    __tablename__ = "question_papers"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("examinations.id"), nullable=False)
    subject_code = Column(String(20), ForeignKey("subjects.code"), nullable=False)
    total_marks = Column(Float, default=70.0)
    duration = Column(String(30), default="3 hours")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    sections = relationship("Section", back_populates="question_paper", cascade="all, delete-orphan")

class Section(Base):
    __tablename__ = "sections"

    id = Column(Integer, primary_key=True, index=True)
    question_paper_id = Column(Integer, ForeignKey("question_papers.id"), nullable=False)
    section_code = Column(String(10), nullable=False)  # A, B, C
    name = Column(String(100), nullable=False)  # MCQs, Short Answer, Long Answer
    max_marks = Column(Float, nullable=False)

    question_paper = relationship("QuestionPaper", back_populates="sections")
    questions = relationship("Question", back_populates="section", cascade="all, delete-orphan")

class Question(Base):
    __tablename__ = "questions"

    id = Column(String(20), primary_key=True)  # e.g. Q1, Q11
    section_id = Column(Integer, ForeignKey("sections.id"), nullable=False)
    question_code = Column(String(20), nullable=False)  # e.g. Q.1, Q.11
    prompt = Column(Text, nullable=False)
    max_marks = Column(Float, nullable=False)
    mark_step = Column(Float, default=0.5)
    question_type = Column(String(30), default="Short Answer")  # MCQ, Short Answer, Long Answer
    options = Column(JSON, nullable=True)  # ['FCFS', 'Round Robin', ...]
    answer_idx = Column(Integer, nullable=True)  # for MCQ suggestions
    bloom = Column(String(30), default="Understand")
    co = Column(String(20), default="CO1")
    is_optional = Column(Boolean, default=False)

    section = relationship("Section", back_populates="questions")
