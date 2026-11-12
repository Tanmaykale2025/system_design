from sqlalchemy import Column, Integer, Text, Float, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base

class DailyNotes(Base):
    __tablename__ = "daily_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    notes = Column(Text, default="", nullable=False)
    actual_study_hours = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('user_id', 'day_id', name='uq_user_day_notes'),
    )

    # Relationships
    day = relationship("LearningDay", back_populates="notes")
    user = relationship("User", back_populates="notes")
