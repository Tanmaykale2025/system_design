from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class TopicBase(BaseModel):
    title: str
    category: str
    sort_order: int = 0

class TopicProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    is_completed: bool = False
    completed_at: Optional[datetime] = None

class TopicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_id: int
    title: str
    category: str
    sort_order: int
    is_completed: bool = False
    completed_at: Optional[datetime] = None

class TopicProgressUpdate(BaseModel):
    is_completed: bool
