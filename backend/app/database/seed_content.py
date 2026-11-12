import json
from sqlalchemy.orm import Session
from app.models.learning_day import LearningDay
from app.models.topic import Topic
from app.models.learning_content import DayResource, DayHomework, QuizQuestion
from app.database.content import CONTENT
from app.core.logging import logger


def seed_learning_content(db: Session) -> None:
    """Idempotently add resources, homework and quiz questions for every day.

    Safe to run on every startup and on databases that were seeded before this
    feature existed: each of the three collections is only filled for a day if
    that day has none yet, so user progress is never touched.
    """
    days = {d.day_number: d for d in db.query(LearningDay).all()}
    added = 0

    for day_number, content in CONTENT.items():
        day = days.get(day_number)
        if not day:
            continue

        topics = db.query(Topic).filter(Topic.day_id == day.id).order_by(Topic.sort_order).all()
        topic_by_pos = {i + 1: t for i, t in enumerate(topics)}

        if db.query(DayResource).filter(DayResource.day_id == day.id).count() == 0:
            for idx, (session, topic_no, title, url, kind, minutes) in enumerate(content["resources"]):
                topic = topic_by_pos.get(topic_no)
                db.add(DayResource(
                    day_id=day.id,
                    topic_id=topic.id if topic else None,
                    session_number=session,
                    title=title,
                    url=url,
                    resource_type=kind,
                    est_minutes=minutes,
                    sort_order=idx,
                ))
                added += 1

        if db.query(DayHomework).filter(DayHomework.day_id == day.id).count() == 0:
            for idx, (task_type, title, description, minutes) in enumerate(content["homework"]):
                db.add(DayHomework(
                    day_id=day.id,
                    task_type=task_type,
                    title=title,
                    description=description,
                    est_minutes=minutes,
                    sort_order=idx,
                ))
                added += 1

        if db.query(QuizQuestion).filter(QuizQuestion.day_id == day.id).count() == 0:
            for idx, (question, options, correct, explanation) in enumerate(content["quiz"]):
                if not 0 <= correct < len(options):
                    raise ValueError(f"Day {day_number} quiz question {idx + 1}: bad correct_index")
                db.add(QuizQuestion(
                    day_id=day.id,
                    question=question,
                    options_json=json.dumps(options),
                    correct_index=correct,
                    explanation=explanation,
                    sort_order=idx,
                ))
                added += 1

    db.commit()
    if added:
        logger.info(f"Seeded {added} learning-content rows (resources, homework, quiz questions).")
