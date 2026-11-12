from pydantic import BaseModel, ConfigDict, Field
from typing import Dict, List, Optional
from datetime import datetime


class ResourceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    session_number: int
    topic_id: Optional[int] = None
    topic_title: Optional[str] = None
    title: str
    url: str
    resource_type: str
    est_minutes: int


class HomeworkResponse(BaseModel):
    id: int
    task_type: str
    title: str
    description: str
    est_minutes: int
    is_completed: bool = False
    completed_at: Optional[datetime] = None


class HomeworkProgressUpdate(BaseModel):
    is_completed: bool


class QuizQuestionResponse(BaseModel):
    """Question as shown to the learner - the answer is NOT included."""
    id: int
    question: str
    options: List[str]


class QuizAttemptSummary(BaseModel):
    score: int
    total: int
    created_at: datetime


class QuizInfo(BaseModel):
    questions: List[QuizQuestionResponse]
    last_attempt: Optional[QuizAttemptSummary] = None
    best_score: Optional[int] = None
    attempts: int = 0


class QuizSubmission(BaseModel):
    # question_id -> chosen option index
    answers: Dict[int, int] = Field(default_factory=dict)


class QuizQuestionResult(BaseModel):
    question_id: int
    question: str
    options: List[str]
    chosen_index: Optional[int] = None
    correct_index: int
    is_correct: bool
    explanation: str


class QuizResult(BaseModel):
    score: int
    total: int
    percentage: float
    passed: bool
    best_score: int
    results: List[QuizQuestionResult]
