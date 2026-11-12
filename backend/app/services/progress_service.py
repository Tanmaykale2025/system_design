from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.models.learning_day import LearningDay
from app.models.topic import Topic
from app.models.topic_progress import TopicProgress
from app.models.daily_notes import DailyNotes
from app.schemas.learning_day import LearningDaySummary, LearningDayDetail, DashboardOverview
from app.schemas.topic import TopicResponse
from app.schemas.daily_task import DailyTaskResponse
from app.schemas.notes import DailyNotesResponse
from app.repositories.days_repo import DaysRepository
from app.services.content_service import ContentService
from app.database.content import level_for_day

class ProgressService:
    @staticmethod
    def get_day_status(
        day_number: int,
        completed_topics: int,
        total_topics: int,
        furthest_active_day: int
    ) -> str:
        if total_topics > 0 and completed_topics == total_topics:
            return "Completed"
        if completed_topics > 0:
            return "In Progress"
        
        # When 0 completed topics:
        if day_number < furthest_active_day:
            return "Missed"
        elif day_number == furthest_active_day or (furthest_active_day == 1 and day_number == 1):
            return "Not Started"
        else:
            return "Upcoming"

    @classmethod
    def get_dashboard_overview(cls, db: Session, user_id: int) -> DashboardOverview:
        days = DaysRepository.get_all(db)
        
        # Map topics progress for this user
        user_progress_query = db.query(TopicProgress).filter(TopicProgress.user_id == user_id).all()
        user_progress_map = {
            p.topic_id: p.is_completed 
            for p in user_progress_query
        }
        
        # Map actual hours from daily notes for this user
        user_notes_query = db.query(DailyNotes).filter(DailyNotes.user_id == user_id).all()
        user_notes_map = {
            n.day_id: n.actual_study_hours 
            for n in user_notes_query
        }

        # Calculate max day that has progress to determine Missed vs Upcoming
        furthest_active_day = 1
        for day in days:
            completed_count = sum(1 for t in day.topics if user_progress_map.get(t.id, False))
            if completed_count > 0:
                furthest_active_day = max(furthest_active_day, day.day_number)

        total_topics_count = 0
        completed_topics_count = 0
        completed_days_count = 0
        day_summaries: List[LearningDaySummary] = []

        consecutive_streak = 0
        streak_broken = False

        for day in days:
            total_t = len(day.topics)
            completed_t = sum(1 for t in day.topics if user_progress_map.get(t.id, False))
            remaining_t = total_t - completed_t
            pct = round((completed_t / total_t * 100), 1) if total_t > 0 else 0.0

            status = cls.get_day_status(day.day_number, completed_t, total_t, furthest_active_day)

            if status == "Completed":
                completed_days_count += 1
                if not streak_broken:
                    consecutive_streak += 1
            else:
                if completed_t > 0 and not streak_broken:
                    consecutive_streak += 1
                streak_broken = True

            total_topics_count += total_t
            completed_topics_count += completed_t

            day_summaries.append(LearningDaySummary(
                id=day.id,
                day_number=day.day_number,
                title=day.title,
                week_number=day.week_number,
                category=day.category,
                planned_hours=day.planned_hours,
                total_topics=total_t,
                completed_topics=completed_t,
                remaining_topics=remaining_t,
                completion_percentage=pct,
                status=status,
                actual_hours=user_notes_map.get(day.id, 0.0)
            ))

        overall_pct = round((completed_topics_count / total_topics_count * 100), 1) if total_topics_count > 0 else 0.0
        remaining_topics_count = total_topics_count - completed_topics_count

        return DashboardOverview(
            overall_percentage=overall_pct,
            total_topics=total_topics_count,
            completed_topics=completed_topics_count,
            remaining_topics=remaining_topics_count,
            completed_days=completed_days_count,
            total_days=len(days),
            current_streak=consecutive_streak,
            days=day_summaries
        )

    @classmethod
    def get_day_detail(cls, db: Session, user_id: int, day_number: int) -> Optional[LearningDayDetail]:
        day = DaysRepository.get_by_day_number(db, day_number)
        if not day:
            return None

        # Fetch this user's progress map
        user_progress_query = db.query(TopicProgress).filter(TopicProgress.user_id == user_id).all()
        user_progress_map = {
            p.topic_id: p 
            for p in user_progress_query
        }

        # Calculate furthest day for status
        days = DaysRepository.get_all(db)
        furthest_active_day = 1
        for d in days:
            c = sum(1 for t in d.topics if user_progress_map.get(t.id) and user_progress_map[t.id].is_completed)
            if c > 0:
                furthest_active_day = max(furthest_active_day, d.day_number)

        # Build TopicResponse list
        topics_res: List[TopicResponse] = []
        completed_topics = 0
        for t in day.topics:
            prog = user_progress_map.get(t.id)
            is_done = prog.is_completed if prog else False
            done_at = prog.completed_at if prog else None
            if is_done:
                completed_topics += 1
            topics_res.append(TopicResponse(
                id=t.id,
                day_id=day.id,
                title=t.title,
                category=t.category,
                sort_order=t.sort_order,
                is_completed=is_done,
                completed_at=done_at
            ))

        total_topics = len(topics_res)
        remaining_topics = total_topics - completed_topics
        pct = round((completed_topics / total_topics * 100), 1) if total_topics > 0 else 0.0
        status = cls.get_day_status(day.day_number, completed_topics, total_topics, furthest_active_day)

        # Build tasks
        tasks_res = [
            DailyTaskResponse(
                id=task.id,
                day_id=task.day_id,
                session_number=task.session_number,
                title=task.title,
                activity_description=task.activity_description,
                planned_minutes=task.planned_minutes,
                related_topics=task.related_topics
            )
            for task in day.tasks
        ]

        # Build user-specific notes
        user_note = db.query(DailyNotes).filter(
            DailyNotes.user_id == user_id,
            DailyNotes.day_id == day.id
        ).first()

        notes_res = None
        if user_note:
            notes_res = DailyNotesResponse(
                id=user_note.id,
                day_id=user_note.day_id,
                notes=user_note.notes or "",
                actual_study_hours=user_note.actual_study_hours or 0.0,
                updated_at=user_note.updated_at
            )

        prev_day = day.day_number - 1 if day.day_number > 1 else None
        next_day = day.day_number + 1 if day.day_number < len(days) else None

        return LearningDayDetail(
            id=day.id,
            day_number=day.day_number,
            title=day.title,
            week_number=day.week_number,
            category=day.category,
            description=day.description,
            milestone=day.milestone,
            expected_outcomes=day.expected_outcomes,
            planned_hours=day.planned_hours,
            total_topics=total_topics,
            completed_topics=completed_topics,
            remaining_topics=remaining_topics,
            completion_percentage=pct,
            status=status,
            topics=topics_res,
            tasks=tasks_res,
            notes=notes_res,
            level=level_for_day(day.day_number),
            resources=ContentService.get_resources(day),
            homework=ContentService.get_homework(db, user_id, day),
            quiz=ContentService.get_quiz_info(db, user_id, day),
            prev_day=prev_day,
            next_day=next_day
        )
