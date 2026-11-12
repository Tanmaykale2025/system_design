from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base

class DailyTask(Base):
    __tablename__ = "daily_tasks"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    session_number = Column(Integer, nullable=False)  # 1, 2, 3, 4
    title = Column(String(255), nullable=False)
    activity_description = Column(Text, nullable=False)
    planned_minutes = Column(Integer, default=60, nullable=False)
    related_topics = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    day = relationship("LearningDay", back_populates="tasks")
