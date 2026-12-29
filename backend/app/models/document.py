from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class ScanBatch(Base):
    __tablename__ = "scan_batches"

    id = Column(String(50), primary_key=True)  # BATCH-2025-OS-014
    exam_title = Column(String(150), nullable=False)
    subject_code = Column(String(20), nullable=False)
    total_pages = Column(Integer, default=0)
    scripts_detected = Column(Integer, default=0)
    confidence = Column(Float, default=0.95)
    status = Column(String(30), default="uploaded")  # uploaded, processing, validated, partial, failed, released
    operator_name = Column(String(100), default="S. Kulkarni")
    exception_count = Column(Integer, default=0)
    stage = Column(Integer, default=1)  # 1 to 6 corresponding to PIPELINE_STAGES
    uploaded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    scripts = relationship("Script", back_populates="batch")
    exceptions = relationship("ExceptionRecord", back_populates="batch")

class Script(Base):
    __tablename__ = "scripts"

    id = Column(String(50), primary_key=True)  # ANON-24OS-8492
    batch_id = Column(String(50), ForeignKey("scan_batches.id"), nullable=True)
    schedule_code = Column(String(50), nullable=True)  # #13979
    subject_code = Column(String(20), ForeignKey("subjects.code"), nullable=False)
    total_pages = Column(Integer, default=24)
    hidden_pages = Column(Integer, default=2)  # front cover identity pages
    quality_score = Column(Float, default=0.95)
    sha256_hash = Column(String(64), nullable=True)  # cryptographic seal
    status = Column(String(30), default="assigned")  # assigned, partial, completed, under-review, frozen, published
    cycle = Column(String(20), default="Primary")  # Primary, Moderation, Revaluation
    current_score = Column(Float, nullable=True)
    max_score = Column(Float, default=70.0)
    active_time = Column(String(20), default="—")
    corrected_count = Column(Integer, default=0)
    total_questions = Column(Integer, default=20)
    pdf_path = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    batch = relationship("ScanBatch", back_populates="scripts")
    pages = relationship("ScriptPage", back_populates="script", cascade="all, delete-orphan")
    evaluations = relationship("Evaluation", back_populates="script")

class ScriptPage(Base):
    __tablename__ = "script_pages"

    id = Column(Integer, primary_key=True, index=True)
    script_id = Column(String(50), ForeignKey("scripts.id"), nullable=False)
    page_number = Column(Integer, nullable=False)
    is_hidden = Column(Boolean, default=False)
    is_visited = Column(Boolean, default=False)
    is_annotated = Column(Boolean, default=False)
    image_path = Column(String(255), nullable=True)

    script = relationship("Script", back_populates="pages")

class ExceptionRecord(Base):
    __tablename__ = "exception_records"

    id = Column(String(30), primary_key=True)  # EX-2249
    batch_id = Column(String(50), ForeignKey("scan_batches.id"), nullable=False)
    script_id = Column(String(50), nullable=True)
    page_range = Column(String(30), nullable=False)
    reason = Column(String(255), nullable=False)
    severity = Column(String(20), default="warning")  # critical, warning
    suggested_action = Column(String(255), nullable=True)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    batch = relationship("ScanBatch", back_populates="exceptions")
