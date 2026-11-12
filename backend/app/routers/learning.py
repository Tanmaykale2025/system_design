from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.core.auth import get_current_user
from app.repositories.days_repo import DaysRepository
from app.services.content_service import ContentService
from app.schemas.learning_content import (
    HomeworkProgressUpdate, HomeworkResponse, QuizSubmission, QuizResult,
)

router = APIRouter(prefix="/learning", tags=["Learning"])


@router.patch("/homework/{homework_id}/progress", response_model=HomeworkResponse)
def update_homework_progress(
    homework_id: int,
    payload: HomeworkProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Mark a homework task as done / not done for the current user."""
    result = ContentService.set_homework_progress(db, current_user.id, homework_id, payload.is_completed)
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Homework {homework_id} not found")
    return result


@router.post("/day/{day_number}/quiz", response_model=QuizResult)
def submit_quiz(
    day_number: int,
    payload: QuizSubmission,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Grade a quiz attempt on the server and return answers with explanations."""
    day = DaysRepository.get_by_day_number(db, day_number)
    if not day:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Day {day_number} not found")
    if not day.quiz_questions:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Day {day_number} has no quiz")
    return ContentService.submit_quiz(db, current_user.id, day, payload.answers)
