from sqlalchemy.orm import Session
from typing import Optional
from app.models.user_settings import UserSettings
from app.models.notification_subscription import NotificationSubscription
from app.schemas.settings import UserSettingsUpdate, NotificationSubscriptionCreate

class SettingsRepository:
    @staticmethod
    def get_settings(db: Session, user_id: int) -> UserSettings:
        settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
        if not settings:
            settings = UserSettings(
                user_id=user_id,
                reminders_enabled=True,
                reminder_time="20:00",
                timezone="Asia/Kolkata",
                notify_incomplete=True,
                notify_missed=True,
                notify_weekly=True
            )
            db.add(settings)
            db.commit()
            db.refresh(settings)
        return settings

    @staticmethod
    def update_settings(db: Session, user_id: int, update_data: UserSettingsUpdate) -> UserSettings:
        settings = SettingsRepository.get_settings(db, user_id)
        data = update_data.model_dump(exclude_unset=True)
        for key, value in data.items():
            setattr(settings, key, value)
        db.commit()
        db.refresh(settings)
        return settings

    @staticmethod
    def add_or_update_subscription(db: Session, sub_data: NotificationSubscriptionCreate) -> NotificationSubscription:
        existing = db.query(NotificationSubscription).filter(
            NotificationSubscription.endpoint == sub_data.endpoint
        ).first()
        if existing:
            existing.keys_p256dh = sub_data.keys_p256dh
            existing.keys_auth = sub_data.keys_auth
            existing.user_agent = sub_data.user_agent
            db.commit()
            db.refresh(existing)
            return existing

        new_sub = NotificationSubscription(
            endpoint=sub_data.endpoint,
            keys_p256dh=sub_data.keys_p256dh,
            keys_auth=sub_data.keys_auth,
            user_agent=sub_data.user_agent
        )
        db.add(new_sub)
        db.commit()
        db.refresh(new_sub)
        return new_sub
