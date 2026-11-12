from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.core.auth import get_current_user
from app.repositories.settings_repo import SettingsRepository
from app.services.reminder_service import ReminderService
from app.schemas.settings import (
    UserSettingsResponse,
    UserSettingsUpdate,
    NotificationSubscriptionCreate,
    NotificationSubscriptionResponse
)
from app.core.websocket import manager

router = APIRouter(prefix="/settings", tags=["Settings"])

@router.get("", response_model=UserSettingsResponse)
def get_user_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Fetch current user reminder and notification preferences."""
    return SettingsRepository.get_settings(db, current_user.id)

@router.put("", response_model=UserSettingsResponse)
def update_user_settings(
    payload: UserSettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update reminder settings and notification preferences for current user."""
    updated = SettingsRepository.update_settings(db, current_user.id, payload)
    manager.broadcast_sync("SETTINGS_UPDATED", {
        "user_id": current_user.id,
        "reminders_enabled": updated.reminders_enabled,
        "reminder_time": updated.reminder_time,
        "timezone": updated.timezone
    })
    return updated

@router.post("/notifications/subscribe", response_model=NotificationSubscriptionResponse)
def subscribe_notifications(
    payload: NotificationSubscriptionCreate,
    db: Session = Depends(get_db)
):
    """Register Web Push subscription for closed-browser reminders."""
    return SettingsRepository.add_or_update_subscription(db, payload)

@router.get("/reminders/status")
def get_reminder_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Check reminder service status and scheduled execution info."""
    return ReminderService.get_reminder_status(db, current_user.id)

@router.post("/reminders/test")
def trigger_test_reminder(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate and return test notification payload for verification."""
    return ReminderService.trigger_test_notification(db, current_user.id)
