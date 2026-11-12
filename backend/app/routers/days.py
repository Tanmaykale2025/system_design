from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.core.auth import get_current_user
from app.services.progress_service import ProgressService
from app.schemas.learning_day import DashboardOverview, LearningDayDetail

router = APIRouter(prefix="/days", tags=["Days"])

@router.get("", response_model=DashboardOverview)
def get_all_days(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Fetch dashboard overview and all 30 days with user-specific progress status."""
    return ProgressService.get_dashboard_overview(db, current_user.id)

@router.get("/{day_number}", response_model=LearningDayDetail)
def get_day_by_number(
    day_number: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Fetch complete details, hourly sessions, topics, and notes for a specific day and user."""
    if day_number < 1 or day_number > 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Day number must be between 1 and 30"
        )
    day = ProgressService.get_day_detail(db, current_user.id, day_number)
    if not day:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Day {day_number} not found"
        )
    return day
