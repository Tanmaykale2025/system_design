from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from app.schemas.topic import TopicResponse
from app.schemas.daily_task import DailyTaskResponse
from app.schemas.notes import DailyNotesResponse
from app.schemas.learning_content import ResourceResponse, HomeworkResponse, QuizInfo

class LearningDaySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_number: int
    title: str
    week_number: int
    category: str
    planned_hours: float
    total_topics: int
    completed_topics: int
    remaining_topics: int
    completion_percentage: float
    status: str  # Upcoming, Not Started, In Progress, Completed, Missed
    actual_hours: float = 0.0

class LearningDayDetail(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_number: int
    title: str
    week_number: int
    category: str
    description: Optional[str] = None
    milestone: Optional[str] = None
    expected_outcomes: Optional[str] = None
    planned_hours: float
    total_topics: int
    completed_topics: int
    remaining_topics: int
    completion_percentage: float
    status: str
    topics: List[TopicResponse]
    tasks: List[DailyTaskResponse]
    notes: Optional[DailyNotesResponse] = None
    level: str = "Beginner"
    resources: List[ResourceResponse] = []
    homework: List[HomeworkResponse] = []
    quiz: Optional[QuizInfo] = None
    prev_day: Optional[int] = None
    next_day: Optional[int] = None

class DashboardOverview(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    overall_percentage: float
    total_topics: int
    completed_topics: int
    remaining_topics: int
    completed_days: int
    total_days: int = 30
    current_streak: int
    days: List[LearningDaySummary]
