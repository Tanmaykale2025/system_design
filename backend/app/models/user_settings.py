from sqlalchemy import Column, Integer, Boolean, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base

class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    reminders_enabled = Column(Boolean, default=True, nullable=False)
    reminder_time = Column(String(10), default="20:00", nullable=False)
    timezone = Column(String(50), default="Asia/Kolkata", nullable=False)
    notify_incomplete = Column(Boolean, default=True, nullable=False)
    notify_missed = Column(Boolean, default=True, nullable=False)
    notify_weekly = Column(Boolean, default=True, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="settings")
