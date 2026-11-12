from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.models.daily_notes import DailyNotes

class NotesRepository:
    @staticmethod
    def get_by_day_id(db: Session, user_id: int, day_id: int) -> Optional[DailyNotes]:
        return db.query(DailyNotes).filter(
            DailyNotes.user_id == user_id,
            DailyNotes.day_id == day_id
        ).first()

    @staticmethod
    def upsert_notes(
        db: Session,
        user_id: int,
        day_id: int,
        notes: Optional[str] = None,
        actual_study_hours: Optional[float] = None
    ) -> DailyNotes:
        record = db.query(DailyNotes).filter(
            DailyNotes.user_id == user_id,
            DailyNotes.day_id == day_id
        ).first()

        if not record:
            record = DailyNotes(
                user_id=user_id,
                day_id=day_id,
                notes=notes if notes is not None else "",
                actual_study_hours=actual_study_hours if actual_study_hours is not None else 0.0
            )
            db.add(record)
        else:
            if notes is not None:
                record.notes = notes
            if actual_study_hours is not None:
                record.actual_study_hours = actual_study_hours
            record.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def delete_notes(db: Session, user_id: int, day_id: int) -> Optional[DailyNotes]:
        record = db.query(DailyNotes).filter(
            DailyNotes.user_id == user_id,
            DailyNotes.day_id == day_id
        ).first()
        if record:
            record.notes = ""
            record.updated_at = datetime.utcnow()
            db.commit()
            db.refresh(record)
        return record
