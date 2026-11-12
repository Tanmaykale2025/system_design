import json
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.learning_day import LearningDay
from app.models.learning_content import HomeworkProgress, DayHomework, QuizAttempt, QuizQuestion
from app.schemas.learning_content import (
    ResourceResponse, HomeworkResponse, QuizInfo, QuizQuestionResponse, QuizAttemptSummary,
    QuizResult, QuizQuestionResult,
)

PASS_PERCENTAGE = 70.0


class ContentService:
    @staticmethod
    def get_resources(day: LearningDay) -> List[ResourceResponse]:
        return [
            ResourceResponse(
                id=r.id,
                session_number=r.session_number,
                topic_id=r.topic_id,
                topic_title=r.topic.title if r.topic else None,
                title=r.title,
                url=r.url,
                resource_type=r.resource_type,
                est_minutes=r.est_minutes,
            )
            for r in day.resources
        ]

    @staticmethod
    def get_homework(db: Session, user_id: int, day: LearningDay) -> List[HomeworkResponse]:
        ids = [h.id for h in day.homework]
        progress = {}
        if ids:
            progress = {
                p.homework_id: p
                for p in db.query(HomeworkProgress).filter(
                    HomeworkProgress.user_id == user_id,
                    HomeworkProgress.homework_id.in_(ids),
                ).all()
            }
        return [
            HomeworkResponse(
                id=h.id,
                task_type=h.task_type,
                title=h.title,
                description=h.description,
                est_minutes=h.est_minutes,
                is_completed=progress[h.id].is_completed if h.id in progress else False,
                completed_at=progress[h.id].completed_at if h.id in progress else None,
            )
            for h in day.homework
        ]

    @staticmethod
    def set_homework_progress(db: Session, user_id: int, homework_id: int, is_completed: bool) -> Optional[HomeworkResponse]:
        hw = db.query(DayHomework).filter(DayHomework.id == homework_id).first()
        if not hw:
            return None
        prog = db.query(HomeworkProgress).filter(
            HomeworkProgress.user_id == user_id,
            HomeworkProgress.homework_id == homework_id,
        ).first()
        if not prog:
            prog = HomeworkProgress(user_id=user_id, homework_id=homework_id)
            db.add(prog)
        prog.is_completed = is_completed
        prog.completed_at = datetime.utcnow() if is_completed else None
        db.commit()
        return HomeworkResponse(
            id=hw.id,
            task_type=hw.task_type,
            title=hw.title,
            description=hw.description,
            est_minutes=hw.est_minutes,
            is_completed=prog.is_completed,
            completed_at=prog.completed_at,
        )

    @staticmethod
    def get_quiz_info(db: Session, user_id: int, day: LearningDay) -> Optional[QuizInfo]:
        if not day.quiz_questions:
            return None
        attempts = db.query(QuizAttempt).filter(
            QuizAttempt.user_id == user_id, QuizAttempt.day_id == day.id
        ).order_by(QuizAttempt.created_at.desc(), QuizAttempt.id.desc()).all()
        last = attempts[0] if attempts else None
        return QuizInfo(
            questions=[
                QuizQuestionResponse(id=q.id, question=q.question, options=json.loads(q.options_json))
                for q in day.quiz_questions
            ],
            last_attempt=QuizAttemptSummary(score=last.score, total=last.total, created_at=last.created_at) if last else None,
            best_score=max((a.score for a in attempts), default=None),
            attempts=len(attempts),
        )

    @staticmethod
    def submit_quiz(db: Session, user_id: int, day: LearningDay, answers: dict) -> QuizResult:
        results: List[QuizQuestionResult] = []
        score = 0
        for q in day.quiz_questions:
            options = json.loads(q.options_json)
            chosen = answers.get(q.id)
            if chosen is not None and not (0 <= chosen < len(options)):
                chosen = None
            correct = chosen == q.correct_index
            score += int(correct)
            results.append(QuizQuestionResult(
                question_id=q.id,
                question=q.question,
                options=options,
                chosen_index=chosen,
                correct_index=q.correct_index,
                is_correct=correct,
                explanation=q.explanation,
            ))

        total = len(day.quiz_questions)
        db.add(QuizAttempt(
            user_id=user_id,
            day_id=day.id,
            score=score,
            total=total,
            answers_json=json.dumps({str(k): v for k, v in answers.items()}),
        ))
        db.commit()

        best = max(
            a.score for a in db.query(QuizAttempt).filter(
                QuizAttempt.user_id == user_id, QuizAttempt.day_id == day.id
            ).all()
        )
        pct = round(score / total * 100, 1) if total else 0.0
        return QuizResult(
            score=score, total=total, percentage=pct,
            passed=pct >= PASS_PERCENTAGE, best_score=best, results=results,
        )
