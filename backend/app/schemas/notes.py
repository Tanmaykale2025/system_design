from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime

class DailyNotesUpdate(BaseModel):
    notes: Optional[str] = None
    actual_study_hours: Optional[float] = Field(default=None, ge=0.0, le=24.0)

class DailyNotesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_id: int
    notes: str
    actual_study_hours: float
    updated_at: datetime
