from app.schemas.topic import (
    TopicBase,
    TopicResponse,
    TopicProgressResponse,
    TopicProgressUpdate
)
from app.schemas.daily_task import DailyTaskResponse
from app.schemas.notes import DailyNotesUpdate, DailyNotesResponse
from app.schemas.learning_day import (
    LearningDaySummary,
    LearningDayDetail,
    DashboardOverview
)
from app.schemas.analytics import (
    KpiMetrics,
    DonutItem,
    DailyBarItem,
    WeeklyProgressItem,
    CategoryComparisonItem,
    ActivityHistoryItem,
    AnalyticsResponse
)
from app.schemas.settings import (
    UserSettingsUpdate,
    UserSettingsResponse,
    NotificationSubscriptionCreate,
    NotificationSubscriptionResponse
)
