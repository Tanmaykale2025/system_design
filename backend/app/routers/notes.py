from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.core.auth import get_current_user
from app.repositories.notes_repo import NotesRepository
from app.repositories.days_repo import DaysRepository
from app.schemas.notes import DailyNotesResponse, DailyNotesUpdate
from app.core.websocket import manager

router = APIRouter(prefix="/notes", tags=["Notes"])

@router.get("/day/{day_id}", response_model=DailyNotesResponse)
def get_notes(
    day_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get notes and actual study hours for a day scoped to current user."""
    notes = NotesRepository.get_by_day_id(db, current_user.id, day_id)
    if not notes:
        notes = NotesRepository.upsert_notes(db, current_user.id, day_id, "", 0.0)
    return notes

@router.put("/day/{day_id}", response_model=DailyNotesResponse)
def update_notes(
    day_id: int,
    payload: DailyNotesUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Save daily notes and actual study hours for current user."""
    day = DaysRepository.get_by_id(db, day_id)
    if not day:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Day with ID {day_id} not found"
        )
    
    updated = NotesRepository.upsert_notes(
        db,
        user_id=current_user.id,
        day_id=day_id,
        notes=payload.notes,
        actual_study_hours=payload.actual_study_hours
    )

    manager.broadcast_sync("NOTES_UPDATED", {
        "user_id": current_user.id,
        "day_id": day_id,
        "notes": updated.notes,
        "actual_study_hours": updated.actual_study_hours,
        "updated_at": updated.updated_at.isoformat() if updated.updated_at else None
    })

    return updated

@router.delete("/day/{day_id}", response_model=DailyNotesResponse)
def delete_notes(
    day_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete / clear notes and hours for a day for current user."""
    day = DaysRepository.get_by_id(db, day_id)
    if not day:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Day with ID {day_id} not found"
        )
    
    cleared = NotesRepository.upsert_notes(
        db,
        user_id=current_user.id,
        day_id=day_id,
        notes="",
        actual_study_hours=0.0
    )

    manager.broadcast_sync("NOTES_DELETED", {
        "user_id": current_user.id,
        "day_id": day_id
    })

    return cleared
