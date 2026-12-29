from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Department(Base):
    __tablename__ = "departments"

    code = Column(String(20), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    head = Column(String(100), nullable=True)

class Subject(Base):
    __tablename__ = "subjects"

    code = Column(String(20), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    dept_code = Column(String(20), ForeignKey("departments.code"), nullable=False)
    semester = Column(Integer, default=1)
    credits = Column(Integer, default=3)
    eligible_evaluators = Column(Integer, default=5)
    tag = Column(String(20), nullable=True)

class FacultyProfile(Base):
    __tablename__ = "faculty_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    faculty_code = Column(String(20), unique=True, index=True, nullable=False)
    dept_code = Column(String(20), ForeignKey("departments.code"), nullable=False)
    subjects = Column(JSON, default=list)  # list of subject codes
    capacity = Column(Integer, default=30)
    assigned_count = Column(Integer, default=0)
    completed_count = Column(Integer, default=0)
    avg_evaluation_time = Column(String(30), default="12m 00s")
    completion_rate = Column(Float, default=0.85)
    availability = Column(String(50), default="Available")

    user = relationship("User", back_populates="faculty_profile")

class ProtectedScriptMapping(Base):
    """The Vault: Holds AES-GCM encrypted mappings between anonymous script IDs and student roll numbers."""
    __tablename__ = "protected_script_mapping"

    id = Column(Integer, primary_key=True, index=True)
    script_id = Column(String(50), unique=True, index=True, nullable=False)
    encrypted_roll_no = Column(String(255), nullable=False)
    encrypted_student_name = Column(String(255), nullable=False)
    subject_code = Column(String(20), nullable=False)
    is_approved = Column(Boolean, default=True)
    audit_notes = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
