from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.models.topic import Topic
from app.models.topic_progress import TopicProgress

class TopicsRepository:
    @staticmethod
    def get_by_id(db: Session, topic_id: int) -> Optional[Topic]:
        return db.query(Topic).filter(Topic.id == topic_id).first()

    @staticmethod
    def get_by_day_id(db: Session, day_id: int) -> List[Topic]:
        return db.query(Topic)\
            .filter(Topic.day_id == day_id)\
            .order_by(Topic.sort_order)\
            .all()

    @staticmethod
    def get_user_progress(db: Session, user_id: int, topic_id: int) -> Optional[TopicProgress]:
        return db.query(TopicProgress).filter(
            TopicProgress.user_id == user_id,
            TopicProgress.topic_id == topic_id
        ).first()

    @staticmethod
    def update_progress(db: Session, user_id: int, topic_id: int, is_completed: bool) -> TopicProgress:
        progress = db.query(TopicProgress).filter(
            TopicProgress.user_id == user_id,
            TopicProgress.topic_id == topic_id
        ).first()

        if not progress:
            progress = TopicProgress(
                user_id=user_id,
                topic_id=topic_id,
                is_completed=is_completed,
                completed_at=datetime.utcnow() if is_completed else None
            )
            db.add(progress)
        else:
            progress.is_completed = is_completed
            progress.completed_at = datetime.utcnow() if is_completed else None
        
        db.commit()
        db.refresh(progress)
        return progress
