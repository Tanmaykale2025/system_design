import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database.base import Base, init_models
from app.database.session import get_db
from app.database.seed_data import seed_database
from app.database.seed_content import seed_learning_content
from app.database.migrations import run_migrations
from app.main import app

# In-memory SQLite with StaticPool so tables persist across sessions
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    init_models()
    Base.metadata.create_all(bind=engine)
    run_migrations(engine)
    db = TestingSessionLocal()
    seed_database(db)
    seed_learning_content(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def client():
    return TestClient(app)

def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_get_all_days(client):
    response = client.get("/api/days")
    assert response.status_code == 200
    data = response.json()
    assert data["total_days"] == 30
    assert len(data["days"]) == 30
    assert data["total_topics"] > 100
    assert data["overall_percentage"] >= 0.0

def test_get_day_detail(client):
    response = client.get("/api/days/1")
    assert response.status_code == 200
    data = response.json()
    assert data["day_number"] == 1
    assert data["title"] == "System Design Introduction"
    assert len(data["topics"]) == 6
    assert len(data["tasks"]) == 4

def test_update_topic_progress_and_recalculate(client):
    # Fetch Day 1 details
    day_res = client.get("/api/days/1").json()
    topic_id = day_res["topics"][0]["id"]
    
    # Check topic
    patch_res = client.patch(f"/api/topics/{topic_id}/progress", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True

    # Verify Day 1 now has 1 completed topic and status 'In Progress'
    updated_day = client.get("/api/days/1").json()
    assert updated_day["completed_topics"] == 1
    assert updated_day["status"] == "In Progress"

    # Toggle it back to verify idempotence
    patch_res2 = client.patch(f"/api/topics/{topic_id}/progress", json={"is_completed": False})
    assert patch_res2.status_code == 200
    assert patch_res2.json()["is_completed"] is False

def test_update_daily_notes_and_hours(client):
    payload = {
        "notes": "Studied client-server architecture and scaling bottlenecks.",
        "actual_study_hours": 3.0
    }
    res = client.put("/api/notes/day/1", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["notes"] == payload["notes"]
    assert data["actual_study_hours"] == 3.0

def test_analytics_endpoint(client):
    res = client.get("/api/analytics")
    assert res.status_code == 200
    data = res.json()
    assert "kpis" in data
    assert "donut_chart" in data
    assert "daily_bars" in data
    assert "weekly_progress" in data
    assert "category_comparison" in data
    assert "activity_history" in data
    assert len(data["weekly_progress"]) == 4

def test_settings_endpoint(client):
    res = client.get("/api/settings")
    assert res.status_code == 200
    assert res.json()["timezone"] == "Asia/Kolkata"

    # Update settings
    update_res = client.put("/api/settings", json={"reminder_time": "19:30"})
    assert update_res.status_code == 200
    assert update_res.json()["reminder_time"] == "19:30"

def test_auth_registration_and_login(client):
    email = "test_learner@example.com"
    pwd = "securepassword123"
    
    # 1. Register
    reg_res = client.post("/api/auth/register", json={
        "email": email,
        "full_name": "Test Learner",
        "password": pwd
    })
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    assert reg_data["user"]["email"] == email
    
    # 2. Login
    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": pwd
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    
    # 3. /auth/me
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == email
    assert me_res.json()["full_name"] == "Test Learner"

def test_multi_user_progress_isolation(client):
    user_a_email = "user_a@example.com"
    user_b_email = "user_b@example.com"
    pwd = "password123"
    
    # Register User A
    res_a = client.post("/api/auth/register", json={
        "email": user_a_email,
        "full_name": "User A",
        "password": pwd
    })
    token_a = res_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}
    
    # Register User B
    res_b = client.post("/api/auth/register", json={
        "email": user_b_email,
        "full_name": "User B",
        "password": pwd
    })
    token_b = res_b.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}
    
    # User A completes topic 1
    patch_res = client.patch("/api/topics/1/progress", json={"is_completed": True}, headers=headers_a)
    assert patch_res.status_code == 200
    
    # User A has 1 completed topic
    days_a = client.get("/api/days", headers=headers_a).json()
    assert days_a["completed_topics"] == 1
    
    # User B MUST have 0 completed topics
    days_b = client.get("/api/days", headers=headers_b).json()
    assert days_b["completed_topics"] == 0



# --------------------------------------------------------------------------
# Learning content: resources, homework, quiz
# --------------------------------------------------------------------------
def _auth_headers(client, email):
    res = client.post("/api/auth/register", json={"email": email, "full_name": "Learner", "password": "Passw0rd!x"})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_every_day_has_resources_homework_and_quiz(client):
    for n in range(1, 31):
        day = client.get(f"/api/days/{n}").json()
        assert len(day["resources"]) >= 5, f"day {n} resources"
        assert len(day["homework"]) >= 3, f"day {n} homework"
        assert day["quiz"] and len(day["quiz"]["questions"]) >= 4, f"day {n} quiz"
        assert day["level"] in ("Beginner", "Intermediate", "Advanced")
        for r in day["resources"]:
            assert r["url"].startswith("https://")
            assert 1 <= r["session_number"] <= 4


def test_quiz_questions_do_not_leak_answers(client):
    quiz = client.get("/api/days/1").json()["quiz"]
    for q in quiz["questions"]:
        assert "correct_index" not in q and "explanation" not in q


def test_level_progresses_beginner_to_advanced(client):
    levels = [client.get(f"/api/days/{n}").json()["level"] for n in (1, 10, 28)]
    assert levels == ["Beginner", "Intermediate", "Advanced"]


def test_homework_progress_is_per_user(client):
    a = _auth_headers(client, "hw_a@example.com")
    b = _auth_headers(client, "hw_b@example.com")
    hw_id = client.get("/api/days/1", headers=a).json()["homework"][0]["id"]

    res = client.patch(f"/api/learning/homework/{hw_id}/progress", json={"is_completed": True}, headers=a)
    assert res.status_code == 200 and res.json()["is_completed"] is True

    assert client.get("/api/days/1", headers=a).json()["homework"][0]["is_completed"] is True
    assert client.get("/api/days/1", headers=b).json()["homework"][0]["is_completed"] is False

    client.patch(f"/api/learning/homework/{hw_id}/progress", json={"is_completed": False}, headers=a)
    assert client.get("/api/days/1", headers=a).json()["homework"][0]["is_completed"] is False
    assert client.patch("/api/learning/homework/999999/progress", json={"is_completed": True}, headers=a).status_code == 404


def test_quiz_grading_and_attempt_history(client):
    h = _auth_headers(client, "quiz_a@example.com")
    quiz = client.get("/api/days/2", headers=h).json()["quiz"]
    assert quiz["attempts"] == 0 and quiz["last_attempt"] is None

    # all wrong-ish / empty submission scores low but is accepted
    empty = client.post("/api/learning/day/2/quiz", json={"answers": {}}, headers=h).json()
    assert empty["score"] == 0 and empty["passed"] is False

    # find the right answers from the grading response, then resubmit perfectly
    perfect = {r["question_id"]: r["correct_index"] for r in empty["results"]}
    res = client.post("/api/learning/day/2/quiz", json={"answers": perfect}, headers=h).json()
    assert res["score"] == res["total"] and res["passed"] is True and res["percentage"] == 100.0
    assert all(r["explanation"] for r in res["results"])

    info = client.get("/api/days/2", headers=h).json()["quiz"]
    assert info["attempts"] == 2 and info["best_score"] == res["total"]
    assert info["last_attempt"]["score"] == res["total"]


def test_quiz_ignores_out_of_range_answers(client):
    h = _auth_headers(client, "quiz_b@example.com")
    q = client.get("/api/days/1", headers=h).json()["quiz"]["questions"][0]
    res = client.post("/api/learning/day/1/quiz", json={"answers": {q["id"]: 99}}, headers=h)
    assert res.status_code == 200 and res.json()["score"] == 0
    assert client.post("/api/learning/day/99/quiz", json={"answers": {}}, headers=h).status_code == 404


def test_content_seeding_is_idempotent():
    db = TestingSessionLocal()
    from app.models.learning_content import DayResource
    before = db.query(DayResource).count()
    seed_learning_content(db)
    assert db.query(DayResource).count() == before
    db.close()
