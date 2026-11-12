from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.models.learning_day import LearningDay

class DaysRepository:
    @staticmethod
    def get_all(db: Session) -> List[LearningDay]:
        return db.query(LearningDay)\
            .options(
                joinedload(LearningDay.topics),
                joinedload(LearningDay.tasks),
                joinedload(LearningDay.notes)
            )\
            .order_by(LearningDay.day_number)\
            .all()

    @staticmethod
    def get_by_day_number(db: Session, day_number: int) -> Optional[LearningDay]:
        return db.query(LearningDay)\
            .options(
                joinedload(LearningDay.topics),
                joinedload(LearningDay.tasks),
                joinedload(LearningDay.notes)
            )\
            .filter(LearningDay.day_number == day_number)\
            .first()

    @staticmethod
    def get_by_id(db: Session, day_id: int) -> Optional[LearningDay]:
        return db.query(LearningDay)\
            .options(
                joinedload(LearningDay.topics),
                joinedload(LearningDay.tasks),
                joinedload(LearningDay.notes)
            )\
            .filter(LearningDay.id == day_id)\
            .first()
