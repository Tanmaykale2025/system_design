from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Boolean, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base


class DayResource(Base):
    """A study resource (article, video, docs ...) attached to a study session of a day."""
    __tablename__ = "day_resources"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    session_number = Column(Integer, nullable=False, default=1)  # which hourly session it belongs to
    title = Column(String(255), nullable=False)
    url = Column(String(1000), nullable=False)
    resource_type = Column(String(30), nullable=False, default="article")  # article|video|docs|interactive|repo|book
    est_minutes = Column(Integer, nullable=False, default=15)
    sort_order = Column(Integer, nullable=False, default=0)

    day = relationship("LearningDay", back_populates="resources")
    topic = relationship("Topic")


class DayHomework(Base):
    """A practice task / homework item for a day."""
    __tablename__ = "day_homework"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    task_type = Column(String(30), nullable=False, default="Practice")  # Practice|Design|Coding|Reflection
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    est_minutes = Column(Integer, nullable=False, default=20)
    sort_order = Column(Integer, nullable=False, default=0)

    day = relationship("LearningDay", back_populates="homework")
    progress = relationship("HomeworkProgress", back_populates="homework", cascade="all, delete-orphan")


class HomeworkProgress(Base):
    __tablename__ = "homework_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    homework_id = Column(Integer, ForeignKey("day_homework.id", ondelete="CASCADE"), nullable=False, index=True)
    is_completed = Column(Boolean, nullable=False, default=False)
    completed_at = Column(DateTime, nullable=True)

    __table_args__ = (UniqueConstraint("user_id", "homework_id", name="uq_user_homework_progress"),)

    homework = relationship("DayHomework", back_populates="progress")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    question = Column(Text, nullable=False)
    options_json = Column(Text, nullable=False)  # JSON list of option strings
    correct_index = Column(Integer, nullable=False)
    explanation = Column(Text, nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)

    day = relationship("LearningDay", back_populates="quiz_questions")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    day_id = Column(Integer, ForeignKey("learning_days.id", ondelete="CASCADE"), nullable=False, index=True)
    score = Column(Integer, nullable=False)
    total = Column(Integer, nullable=False)
    answers_json = Column(Text, nullable=False, default="{}")  # {question_id: chosen_index}
    created_at = Column(DateTime, default=datetime.utcnow)
