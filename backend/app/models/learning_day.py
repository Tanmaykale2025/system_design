from sqlalchemy import Column, Integer, String, Text, Float, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base

class LearningDay(Base):
    __tablename__ = "learning_days"

    id = Column(Integer, primary_key=True, index=True)
    day_number = Column(Integer, unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    week_number = Column(Integer, nullable=False)
    category = Column(String(50), nullable=False)  # HLD, LLD, Practical
    description = Column(Text, nullable=True)
    milestone = Column(String(255), nullable=True)
    expected_outcomes = Column(Text, nullable=True)
    planned_hours = Column(Float, default=3.5, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    topics = relationship("Topic", back_populates="day", cascade="all, delete-orphan", order_by="Topic.sort_order")
    tasks = relationship("DailyTask", back_populates="day", cascade="all, delete-orphan", order_by="DailyTask.session_number")
    notes = relationship("DailyNotes", back_populates="day", cascade="all, delete-orphan")
    resources = relationship("DayResource", back_populates="day", cascade="all, delete-orphan", order_by="DayResource.sort_order")
    homework = relationship("DayHomework", back_populates="day", cascade="all, delete-orphan", order_by="DayHomework.sort_order")
    quiz_questions = relationship("QuizQuestion", back_populates="day", cascade="all, delete-orphan", order_by="QuizQuestion.sort_order")
