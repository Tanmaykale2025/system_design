from sqlalchemy import Column, Integer, Text, String, DateTime
from datetime import datetime
from app.database.base import Base

class NotificationSubscription(Base):
    __tablename__ = "notification_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    endpoint = Column(Text, nullable=False, unique=True)
    keys_p256dh = Column(Text, nullable=True)
    keys_auth = Column(Text, nullable=True)
    user_agent = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
