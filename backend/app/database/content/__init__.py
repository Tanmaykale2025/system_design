"""Curated learning content (resources, homework, quizzes) for the 30-day curriculum."""
from app.database.content.days_01_10 import CONTENT as _C1
from app.database.content.days_11_20 import CONTENT as _C2
from app.database.content.days_21_30 import CONTENT as _C3

CONTENT = {**_C1, **_C2, **_C3}


def level_for_day(day_number: int) -> str:
    """Progressive difficulty: beginner -> intermediate -> advanced."""
    if day_number <= 7:
        return "Beginner"
    if day_number <= 21:
        return "Intermediate"
    return "Advanced"
