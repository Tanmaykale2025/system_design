from sqlalchemy.orm import Session
from typing import List, Dict
from app.models.learning_day import LearningDay
from app.models.topic import Topic
from app.models.topic_progress import TopicProgress
from app.models.daily_notes import DailyNotes
from app.repositories.days_repo import DaysRepository
from app.services.progress_service import ProgressService
from app.schemas.analytics import (
    AnalyticsResponse,
    KpiMetrics,
    DonutItem,
    DailyBarItem,
    WeeklyProgressItem,
    CategoryComparisonItem,
    ActivityHistoryItem,
    PendingTopicItem,
    MissedDayItem,
    WeeklyMilestoneItem,
    StudyHoursAnalysis
)

WEEK_TITLES = {
    1: "HLD Fundamentals",
    2: "Advanced HLD",
    3: "LLD and Design Patterns",
    4: "UML and Practical System Design"
}

WEEK_MILESTONES = {
    1: "Master core distributed system foundations, client-server models, networking, databases, and scaling patterns.",
    2: "Design ultra-low-latency architectures with caching, load balancing, CDNs, Kafka queues, and high availability.",
    3: "Solidify OOP, SOLID principles, creational, structural, and behavioral design patterns through concrete LLD implementations.",
    4: "Draft full UML diagrams and execute real-world production designs for URL Shortener, YouTube, and Parking Lot."
}

class AnalyticsService:
    @classmethod
    def get_analytics(cls, db: Session, user_id: int) -> AnalyticsResponse:
        days = DaysRepository.get_all(db)
        
        # Topic progress map for user
        all_progress = {
            p.topic_id: p.is_completed 
            for p in db.query(TopicProgress).filter(TopicProgress.user_id == user_id).all()
        }

        # Notes map for actual study hours for user
        all_notes = {
            n.day_id: (n.actual_study_hours, n.notes) 
            for n in db.query(DailyNotes).filter(DailyNotes.user_id == user_id).all()
        }

        # Determine furthest day for status calculation
        furthest_active_day = 1
        for d in days:
            comp = sum(1 for t in d.topics if all_progress.get(t.id, False))
            if comp > 0:
                furthest_active_day = max(furthest_active_day, d.day_number)

        total_topics = 0
        completed_topics = 0
        total_planned_hours = 0.0
        total_actual_hours = 0.0
        completed_days_count = 0

        # Streak calculation
        consecutive_streak = 0
        streak_broken = False

        daily_bars: List[DailyBarItem] = []
        activity_history: List[ActivityHistoryItem] = []
        pending_topics: List[PendingTopicItem] = []
        missed_days: List[MissedDayItem] = []

        # Weekly buckets
        weekly_data: Dict[int, Dict] = {
            w: {
                "total_topics": 0,
                "completed_topics": 0,
                "total_days": 0,
                "completed_days": 0
            } for w in range(1, 5)
        }

        # Category buckets (HLD vs LLD)
        category_data: Dict[str, Dict] = {
            "HLD": {"total": 0, "completed": 0},
            "LLD": {"total": 0, "completed": 0}
        }

        for day in days:
            d_total = len(day.topics)
            d_completed = sum(1 for t in day.topics if all_progress.get(t.id, False))
            d_remaining = d_total - d_completed
            d_pct = round((d_completed / d_total * 100), 1) if d_total > 0 else 0.0

            status = ProgressService.get_day_status(
                day.day_number, 
                d_completed, 
                d_total, 
                furthest_active_day
            )

            is_day_done = (status == "Completed")
            if is_day_done:
                completed_days_count += 1
                if not streak_broken:
                    consecutive_streak += 1
            else:
                if d_completed > 0 and not streak_broken:
                    consecutive_streak += 1
                streak_broken = True

            total_topics += d_total
            completed_topics += d_completed
            total_planned_hours += day.planned_hours

            actual_hrs = all_notes.get(day.id, (0.0, ""))[0]
            total_actual_hours += actual_hrs

            # Daily Bar chart item
            daily_bars.append(DailyBarItem(
                day=f"Day {day.day_number}",
                day_number=day.day_number,
                completed=d_completed,
                total=d_total,
                percentage=d_pct
            ))

            # Activity item
            activity_history.append(ActivityHistoryItem(
                day=f"Day {day.day_number}",
                day_number=day.day_number,
                planned_hours=day.planned_hours,
                actual_hours=actual_hrs,
                completed_topics=d_completed,
                is_completed=is_day_done
            ))

            # Missed day detection
            if status == "Missed":
                missed_days.append(MissedDayItem(
                    day_number=day.day_number,
                    title=day.title,
                    week_number=day.week_number,
                    remaining_topics=d_remaining,
                    planned_hours=day.planned_hours
                ))

            # Weekly aggregations
            w_num = day.week_number
            if w_num in weekly_data:
                weekly_data[w_num]["total_topics"] += d_total
                weekly_data[w_num]["completed_topics"] += d_completed
                weekly_data[w_num]["total_days"] += 1
                if is_day_done:
                    weekly_data[w_num]["completed_days"] += 1

            # Topics & Category breakdowns
            for t in day.topics:
                is_t_done = all_progress.get(t.id, False)
                cat_key = "HLD" if t.category == "HLD" else "LLD"
                category_data[cat_key]["total"] += 1
                if is_t_done:
                    category_data[cat_key]["completed"] += 1
                else:
                    pending_topics.append(PendingTopicItem(
                        id=t.id,
                        day_number=day.day_number,
                        day_title=day.title,
                        topic_title=t.title,
                        category=t.category
                    ))

        remaining_topics = total_topics - completed_topics
        overall_percentage = round((completed_topics / total_topics * 100), 1) if total_topics > 0 else 0.0

        # Donut Chart Data
        donut_chart = [
            DonutItem(name="Completed", value=completed_topics, color="#10B981"),
            DonutItem(name="Remaining", value=remaining_topics, color="#6366F1")
        ]

        # Weekly Progress list
        weekly_progress: List[WeeklyProgressItem] = []
        weekly_milestones: List[WeeklyMilestoneItem] = []
        for w in range(1, 5):
            w_dict = weekly_data[w]
            w_total_t = w_dict["total_topics"]
            w_comp_t = w_dict["completed_topics"]
            w_pct = round((w_comp_t / w_total_t * 100), 1) if w_total_t > 0 else 0.0
            is_w_milestone_done = (w_dict["completed_days"] == w_dict["total_days"] and w_dict["total_days"] > 0)

            weekly_progress.append(WeeklyProgressItem(
                week=f"Week {w}",
                week_number=w,
                title=WEEK_TITLES.get(w, f"Week {w}"),
                total_topics=w_total_t,
                completed_topics=w_comp_t,
                percentage=w_pct,
                completed_days=w_dict["completed_days"],
                total_days=w_dict["total_days"]
            ))

            weekly_milestones.append(WeeklyMilestoneItem(
                week_number=w,
                title=WEEK_TITLES.get(w, f"Week {w}"),
                milestone=WEEK_MILESTONES.get(w, ""),
                is_completed=is_w_milestone_done,
                completed_days=w_dict["completed_days"],
                total_days=w_dict["total_days"]
            ))

        # Category comparison (HLD vs LLD)
        category_comparison = [
            CategoryComparisonItem(
                category="HLD",
                total_topics=category_data["HLD"]["total"],
                completed_topics=category_data["HLD"]["completed"],
                percentage=round((category_data["HLD"]["completed"] / category_data["HLD"]["total"] * 100), 1)
                if category_data["HLD"]["total"] > 0 else 0.0
            ),
            CategoryComparisonItem(
                category="LLD",
                total_topics=category_data["LLD"]["total"],
                completed_topics=category_data["LLD"]["completed"],
                percentage=round((category_data["LLD"]["completed"] / category_data["LLD"]["total"] * 100), 1)
                if category_data["LLD"]["total"] > 0 else 0.0
            )
        ]

        # Study hours analysis
        variance = round(total_actual_hours - total_planned_hours, 1)
        avg_daily = round(total_actual_hours / len(days), 1) if days else 0.0
        hours_analysis = StudyHoursAnalysis(
            total_planned=round(total_planned_hours, 1),
            total_actual=round(total_actual_hours, 1),
            variance_hours=variance,
            average_daily_actual=avg_daily
        )

        kpis = KpiMetrics(
            total_topics=total_topics,
            completed_topics=completed_topics,
            remaining_topics=remaining_topics,
            overall_percentage=overall_percentage,
            completed_days=completed_days_count,
            total_days=len(days),
            total_actual_hours=round(total_actual_hours, 1),
            total_planned_hours=round(total_planned_hours, 1),
            current_streak=consecutive_streak
        )

        return AnalyticsResponse(
            kpis=kpis,
            donut_chart=donut_chart,
            daily_bars=daily_bars,
            weekly_progress=weekly_progress,
            category_comparison=category_comparison,
            activity_history=activity_history,
            pending_topics=pending_topics[:20],  # top pending for quick view
            missed_days=missed_days,
            weekly_milestones=weekly_milestones,
            hours_analysis=hours_analysis
        )
