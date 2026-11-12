from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.user import User
from app.models.topic_progress import TopicProgress
from app.core.auth import get_current_user
from app.repositories.topics_repo import TopicsRepository
from app.schemas.topic import TopicResponse, TopicProgressUpdate
from app.core.websocket import manager

router = APIRouter(prefix="/topics", tags=["Topics"])

@router.get("/day/{day_id}", response_model=List[TopicResponse])
def get_topics_for_day(
    day_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Fetch all topics for a specific day with current user's completion status."""
    topics = TopicsRepository.get_by_day_id(db, day_id)
    user_progress = {
        p.topic_id: p 
        for p in db.query(TopicProgress).filter(
            TopicProgress.user_id == current_user.id,
            TopicProgress.topic_id.in_([t.id for t in topics])
        ).all()
    }

    return [
        TopicResponse(
            id=t.id,
            day_id=t.day_id,
            title=t.title,
            category=t.category,
            sort_order=t.sort_order,
            is_completed=user_progress[t.id].is_completed if t.id in user_progress else False,
            completed_at=user_progress[t.id].completed_at if t.id in user_progress else None
        )
        for t in topics
    ]

@router.patch("/{topic_id}/progress", response_model=TopicResponse)
def update_topic_progress(
    topic_id: int,
    payload: TopicProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Immediately toggle topic completion status for the current user."""
    topic = TopicsRepository.get_by_id(db, topic_id)
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Topic with ID {topic_id} not found"
        )
    
    progress = TopicsRepository.update_progress(db, current_user.id, topic_id, payload.is_completed)
    
    # Real-time WebSocket broadcast
    manager.broadcast_sync("TOPIC_UPDATED", {
        "user_id": current_user.id,
        "topic_id": topic.id,
        "day_id": topic.day_id,
        "is_completed": progress.is_completed,
        "completed_at": progress.completed_at.isoformat() if progress.completed_at else None
    })

    return TopicResponse(
        id=topic.id,
        day_id=topic.day_id,
        title=topic.title,
        category=topic.category,
        sort_order=topic.sort_order,
        is_completed=progress.is_completed,
        completed_at=progress.completed_at
    )
