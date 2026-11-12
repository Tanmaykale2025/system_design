from pydantic import BaseModel
from typing import List, Optional

class KpiMetrics(BaseModel):
    total_topics: int
    completed_topics: int
    remaining_topics: int
    overall_percentage: float
    completed_days: int
    total_days: int = 30
    total_actual_hours: float
    total_planned_hours: float
    current_streak: int

class DonutItem(BaseModel):
    name: str
    value: int
    color: str

class DailyBarItem(BaseModel):
    day: str
    day_number: int
    completed: int
    total: int
    percentage: float

class WeeklyProgressItem(BaseModel):
    week: str
    week_number: int
    title: str
    total_topics: int
    completed_topics: int
    percentage: float
    completed_days: int
    total_days: int

class CategoryComparisonItem(BaseModel):
    category: str
    total_topics: int
    completed_topics: int
    percentage: float

class ActivityHistoryItem(BaseModel):
    day: str
    day_number: int
    planned_hours: float
    actual_hours: float
    completed_topics: int
    is_completed: bool

class PendingTopicItem(BaseModel):
    id: int
    day_number: int
    day_title: str
    topic_title: str
    category: str

class MissedDayItem(BaseModel):
    day_number: int
    title: str
    week_number: int
    remaining_topics: int
    planned_hours: float

class WeeklyMilestoneItem(BaseModel):
    week_number: int
    title: str
    milestone: str
    is_completed: bool
    completed_days: int
    total_days: int

class StudyHoursAnalysis(BaseModel):
    total_planned: float
    total_actual: float
    variance_hours: float
    average_daily_actual: float

class AnalyticsResponse(BaseModel):
    kpis: KpiMetrics
    donut_chart: List[DonutItem]
    daily_bars: List[DailyBarItem]
    weekly_progress: List[WeeklyProgressItem]
    category_comparison: List[CategoryComparisonItem]
    activity_history: List[ActivityHistoryItem]
    pending_topics: List[PendingTopicItem]
    missed_days: List[MissedDayItem]
    weekly_milestones: List[WeeklyMilestoneItem]
    hours_analysis: StudyHoursAnalysis
