from sqlalchemy.orm import Session
from datetime import datetime
import pytz
from app.repositories.settings_repo import SettingsRepository
from app.services.analytics_service import AnalyticsService
from app.core.logging import logger

class ReminderService:
    @staticmethod
    def get_reminder_status(db: Session, user_id: int = 1):
        settings = SettingsRepository.get_settings(db, user_id)
        tz_str = settings.timezone or "Asia/Kolkata"
        try:
            tz = pytz.timezone(tz_str)
            current_time = datetime.now(tz).strftime("%H:%M:%S (%Z)")
        except Exception:
            current_time = datetime.utcnow().strftime("%H:%M:%S (UTC)")

        analytics = AnalyticsService.get_analytics(db, user_id)
        pending_count = analytics.kpis.remaining_topics
        missed_count = len(analytics.missed_days)

        return {
            "reminders_enabled": settings.reminders_enabled,
            "scheduled_time": settings.reminder_time,
            "timezone": settings.timezone,
            "current_server_time": current_time,
            "pending_topics_count": pending_count,
            "missed_days_count": missed_count,
            "next_scheduled_notification": f"Today at {settings.reminder_time} ({settings.timezone})" 
                if settings.reminders_enabled else "Disabled"
        }

    @staticmethod
    def trigger_test_notification(db: Session, user_id: int = 1, title: str = "System Design Tracker Reminder"):
        settings = SettingsRepository.get_settings(db, user_id)
        analytics = AnalyticsService.get_analytics(db, user_id)
        
        body_parts = []
        if settings.notify_incomplete:
            body_parts.append(f"You have {analytics.kpis.remaining_topics} topics remaining.")
        if settings.notify_missed and analytics.missed_days:
            body_parts.append(f"{len(analytics.missed_days)} days need catch-up.")
        
        message_body = " ".join(body_parts) if body_parts else "Keep up your momentum on your 30-day System Design journey!"
        
        logger.info(f"Test notification generated: {title} - {message_body}")
        return {
            "status": "success",
            "title": title,
            "body": message_body,
            "icon": "/favicon.svg",
            "badge": "/favicon.svg",
            "timestamp": datetime.utcnow().isoformat()
        }
