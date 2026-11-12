from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class UserSettingsUpdate(BaseModel):
    reminders_enabled: Optional[bool] = None
    reminder_time: Optional[str] = None
    timezone: Optional[str] = None
    notify_incomplete: Optional[bool] = None
    notify_missed: Optional[bool] = None
    notify_weekly: Optional[bool] = None

class UserSettingsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    reminders_enabled: bool
    reminder_time: str
    timezone: str
    notify_incomplete: bool
    notify_missed: bool
    notify_weekly: bool
    updated_at: datetime

class NotificationSubscriptionCreate(BaseModel):
    endpoint: str
    keys_p256dh: Optional[str] = None
    keys_auth: Optional[str] = None
    user_agent: Optional[str] = None

class NotificationSubscriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    endpoint: str
    created_at: datetime
