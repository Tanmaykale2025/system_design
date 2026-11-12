from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.core.auth import get_admin_user
from app.models.user import User
from app.models.learning_day import LearningDay
from app.models.topic import Topic
from app.models.topic_progress import TopicProgress
from app.models.daily_notes import DailyNotes
from app.schemas.user import AdminUserSummary, AdminUserDetail, AdminDayProgress, AdminStats
from app.core.logging import logger

router = APIRouter(prefix="/admin", tags=["Admin"])


def _build_user_summary(db: Session, user: User) -> AdminUserSummary:
    """Build an AdminUserSummary for one user."""
    total_topics = db.query(func.count(Topic.id)).scalar() or 0
    completed_topics = (
        db.query(func.count(TopicProgress.id))
        .filter(TopicProgress.user_id == user.id, TopicProgress.is_completed == True)
        .scalar()
        or 0
    )
    total_days = db.query(func.count(LearningDay.id)).scalar() or 0
    # A day counts as completed when all its topics are done
    completed_days = 0
    days = db.query(LearningDay).all()
    for day in days:
        day_total = db.query(func.count(Topic.id)).filter(Topic.day_id == day.id).scalar() or 0
        if day_total == 0:
            continue
        day_done = (
            db.query(func.count(TopicProgress.id))
            .join(Topic, TopicProgress.topic_id == Topic.id)
            .filter(Topic.day_id == day.id, TopicProgress.user_id == user.id, TopicProgress.is_completed == True)
            .scalar()
            or 0
        )
        if day_done >= day_total:
            completed_days += 1

    total_actual_hours = (
        db.query(func.coalesce(func.sum(DailyNotes.actual_study_hours), 0.0))
        .filter(DailyNotes.user_id == user.id)
        .scalar()
        or 0.0
    )
    overall_percentage = round((completed_topics / total_topics * 100) if total_topics > 0 else 0.0, 1)

    return AdminUserSummary(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        is_admin=user.is_admin,
        created_at=user.created_at,
        completed_topics=completed_topics,
        total_topics=total_topics,
        overall_percentage=overall_percentage,
        completed_days=completed_days,
        total_actual_hours=float(total_actual_hours),
    )


@router.get("/users", response_model=list[AdminUserSummary])
def list_all_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(get_admin_user),
):
    """Return a summary of all registered users with their progress stats."""
    users = db.query(User).order_by(User.created_at).all()
    return [_build_user_summary(db, u) for u in users]


@router.get("/users/{user_id}", response_model=AdminUserDetail)
def get_user_detail(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_admin_user),
):
    """Return full per-day progress breakdown for one user."""
    from fastapi import HTTPException, status
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    summary = _build_user_summary(db, user)
    days = db.query(LearningDay).order_by(LearningDay.day_number).all()

    day_progresses: list[AdminDayProgress] = []
    for day in days:
        topics = db.query(Topic).filter(Topic.day_id == day.id).all()
        total = len(topics)
        done = 0
        for t in topics:
            tp = (
                db.query(TopicProgress)
                .filter(TopicProgress.topic_id == t.id, TopicProgress.user_id == user_id)
                .first()
            )
            if tp and tp.is_completed:
                done += 1

        pct = round((done / total * 100) if total > 0 else 0.0, 1)
        notes_row = (
            db.query(DailyNotes)
            .filter(DailyNotes.day_id == day.id, DailyNotes.user_id == user_id)
            .first()
        )
        actual_hours = notes_row.actual_study_hours if notes_row else 0.0

        if done == 0 and actual_hours == 0:
            status_str = "Not Started"
        elif done == total and total > 0:
            status_str = "Completed"
        elif done > 0 or actual_hours > 0:
            status_str = "In Progress"
        else:
            status_str = "Not Started"

        day_progresses.append(
            AdminDayProgress(
                day_number=day.day_number,
                title=day.title,
                week_number=day.week_number,
                category=day.category,
                completed_topics=done,
                total_topics=total,
                completion_percentage=pct,
                actual_hours=float(actual_hours),
                status=status_str,
            )
        )

    return AdminUserDetail(user=summary, days=day_progresses)


@router.get("/stats", response_model=AdminStats)
def get_platform_stats(
    db: Session = Depends(get_db),
    _admin: User = Depends(get_admin_user),
):
    """Return aggregate platform-wide statistics."""
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0
    total_topics = db.query(func.count(Topic.id)).scalar() or 0
    total_topics_completed = (
        db.query(func.count(TopicProgress.id))
        .filter(TopicProgress.is_completed == True)
        .scalar()
        or 0
    )
    # Platform completion = total completed across all users / (total_topics * total_non_admin_users)
    normal_users = db.query(func.count(User.id)).filter(User.is_admin == False, User.is_active == True).scalar() or 0
    denominator = total_topics * normal_users if normal_users > 0 and total_topics > 0 else 1
    platform_pct = round(total_topics_completed / denominator * 100, 1)

    return AdminStats(
        total_users=total_users,
        total_active_users=total_active_users,
        platform_completion_percentage=min(platform_pct, 100.0),
        total_topics_completed=total_topics_completed,
        total_topics=total_topics,
    )

