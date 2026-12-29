from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Text
from backend.app.core.database import Base

class ReviewItem(Base):
    __tablename__ = "review_items"

    id = Column(Integer, primary_key=True, index=True)
    evaluation_id = Column(Integer, ForeignKey("evaluations.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    original_score = Column(Float, nullable=False)
    moderated_score = Column(Float, nullable=True)
    score_delta = Column(Float, default=0.0)
    reason = Column(Text, nullable=True)
    status = Column(String(30), default="pending")  # pending, approved, correction-requested
    cycle = Column(String(30), default="Moderation")  # Moderation, Revaluation
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime, nullable=True)
