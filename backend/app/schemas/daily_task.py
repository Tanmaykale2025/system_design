from pydantic import BaseModel, ConfigDict
from typing import Optional

class DailyTaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_id: int
    session_number: int
    title: str
    activity_description: str
    planned_minutes: int
    related_topics: Optional[str] = None
