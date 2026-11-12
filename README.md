# System Design 30-Day Learning Tracker 🚀

A production-quality full-stack web application engineered to guide and track your intensive 30-day journey mastering High-Level Design (HLD), Low-Level Design (LLD), Object-Oriented Design Patterns, and Real-World Distributed Architectures.

---

## 🌟 Key Features

- **Advent-Calendar Style 30-Day Dashboard**: Visual advent-calendar-style cards for each day featuring Day badges, category tags (`HLD` vs `LLD`), planned duration (3.5h), live progress bars, and dynamic status badges (`Upcoming`, `Not Started`, `In Progress`, `Completed`, `Missed`).
- **Interactive Daily Learning Page (`/day/:dayNumber`)**:
  - Live topic checkboxes with instant database persistence via REST API.
  - Automatic recalculation of completed/remaining topics and completion percentage.
  - Confetti celebration when a day reaches 100% completion.
  - 4-session hourly study timetable (Concept Learning, Deep Dive, Practical Implementation, Revision).
  - Daily milestone and expected outcomes overview.
  - Personal study notes and actual study hours logging.
  - Previous Day and Next Day navigation controls.
- **Analytics & Reports Dashboard (`/reports`)**:
  - 6 KPI telemetry cards: Total Topics, Completed Topics, Remaining Topics, Overall Completion %, Completed Days, and Actual Study Hours.
  - Active learning streak counter with flame animation.
  - Recharts Visualizations:
    1. **Donut Chart**: Completed vs Remaining curriculum topics.
    2. **Weekly Bar Chart**: Progress across the 4 weeks (Weeks 1 to 4).
    3. **Daily Topics Bar Chart**: Individual topics completed across all 30 days.
    4. **HLD vs LLD Comparison Chart**: Real-time progress split between High-Level and Low-Level topics.
    5. **Study Hours Telemetry Chart**: Actual logged study hours vs 3.5-hour planned target line.
  - Prioritized Pending Topics queue and Missed Days catch-up list.
  - Weekly milestone checklist.
  - Planned vs Actual study hours analysis.
- **Reminder & Notification Preferences (`/reminders`)**:
  - Browser notification permission handling (`granted`, `denied`, `default`).
  - Web Push service worker (`sw.js`) for closed-browser reminders.
  - Scheduled reminder time configuration (default `20:00`).
  - Configurable timezone (default `Asia/Kolkata`).
  - Granular triggers for incomplete tasks, missed days, and weekly digests.
  - Interactive "Send Test Notification" button with immediate system dispatch.
- **Dark & Light Mode**: Seamless theme toggling with system preference detection and localStorage persistence.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Canvas-Confetti |
| **Backend** | Python 3.10+, FastAPI, SQLAlchemy 2.0, Pydantic V2, Pydantic Settings, Pytz |
| **Database** | PostgreSQL 15 (Docker) / SQLite (Zero-config local fallback) |
| **DevOps** | Docker, Docker Compose, Multi-stage builds, Nginx |
| **Testing** | Pytest (Backend API tests), Vitest (Frontend unit tests) |

---

## 🏗️ Architecture & Project Structure

```text
system_design/
├── docker-compose.yml          # Multi-container orchestration (Postgres, Backend, Frontend)
├── .env.example                # Global environment template
├── README.md                   # Complete documentation
│
├── backend/
│   ├── Dockerfile              # Python 3.10 slim container definition
│   ├── requirements.txt        # Backend dependencies
│   ├── seed.py                 # Standalone CLI seeding script
│   ├── .env.example            # Backend env template
│   ├── app/
│   │   ├── main.py             # FastAPI entrypoint, CORS, lifespan seeding
│   │   ├── core/               # App configuration and structured logging
│   │   ├── database/           # Base, sessionmaker, and 30-day curriculum seed
│   │   ├── models/             # SQLAlchemy ORM models (LearningDay, Topic, etc.)
│   │   ├── schemas/            # Pydantic V2 validation schemas
│   │   ├── repositories/       # Normalized data access layer
│   │   ├── services/           # Business logic, streak calculation, telemetry
│   │   └── routers/            # Modular FastAPI routers (/days, /topics, /notes, /analytics, /settings)
│   └── tests/
│       └── test_api.py         # Pytest API integration test suite
│
└── frontend/
    ├── Dockerfile              # Multi-stage build with Nginx
    ├── nginx.conf              # SPA routing & API reverse proxy configuration
    ├── package.json            # Node dependencies and scripts
    ├── vite.config.ts          # Vite build and dev server proxy config
    ├── tailwind.config.js      # Design system color tokens and typography
    ├── public/
    │   ├── favicon.svg         # Architecture cube SVG icon
    │   └── sw.js               # Web Push service worker
    └── src/
        ├── App.tsx             # Root router
        ├── main.tsx            # DOM bootstrap
        ├── types/              # Full TypeScript model definitions
        ├── services/api.ts     # Type-safe API client
        ├── hooks/              # useTheme, useNotifications
        ├── layouts/            # MainLayout with Navbar and Footer
        ├── components/         # AdventDayCard, ProgressBar, StatusBadge, ScheduleTimeline, TopicCheckbox
        ├── pages/              # HomeDashboard, DailyLearningPage, ReportsPage, ReminderSettingsPage
        └── utils/              # Status tokens, confetti, formatters
```

---

## 🚀 Quickstart Guide

### Option 1: Running with Docker Compose (Recommended)

1. Clone or navigate to the repository:
   ```bash
   cd system_design
   ```

2. Copy the sample environment file:
   ```bash
   cp .env.example .env
   ```

3. Start all services (PostgreSQL database, FastAPI backend, and Nginx frontend):
   ```bash
   docker compose up --build
   ```

4. Open your browser:
   - **Frontend Application**: [http://localhost:3000](http://localhost:3000)
   - **Backend Interactive Swagger API Docs**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)
   - **Backend ReDoc Documentation**: [http://localhost:8000/api/redoc](http://localhost:8000/api/redoc)

---

### Option 2: Single-Command Local Startup (Recommended)

Simply run the startup script from the root directory:
```bash
./start.bash
# or
bash start.bash
```
This automatically:
1. Detects your Python environment and runs the database seed check.
2. Starts the FastAPI backend server on `http://localhost:8000`.
3. Starts the Vite React frontend on `http://localhost:5173`.
4. Gracefully terminates and cleans up both servers when you press **`Ctrl+C`**.

*Windows users can also run:*
```powershell
.\start.ps1
# or double-click start.bat
```

---

### Option 3: Manual Step-by-Step Setup

#### 1. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt

# Run seed script to populate all 30 days & topics (uses SQLite locally by default)
python seed.py

# Start FastAPI dev server on port 8000
uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install

# Start Vite dev server on port 5173 (proxies /api to localhost:8000)
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Running Tests

### Backend Tests (Pytest)
```bash
cd backend
.\venv\Scripts\python -m pytest tests/ -v
```
All 7 integration tests verify:
- Health check endpoint
- Dashboard overview and 30-day summaries
- Day details retrieval (sessions, milestone, topics)
- Instant topic checkbox updates and dynamic status recalculation
- Daily notes and study hours persistence
- Dynamic analytics calculations (KPIs, charts, distributions)
- Reminder settings update

### Frontend Tests (Vitest)
```bash
cd frontend
npm test
# or
npx vitest run
```
Verifies status tokens, badge colors, and category styling helpers.

---

## 📚 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/days` | Fetch dashboard overview and all 30 days summaries |
| `GET` | `/api/days/{day_number}` | Fetch full details, tasks, topics, and notes for a day |
| `GET` | `/api/topics/day/{day_id}` | Fetch all topics for a specific day |
| `PATCH` | `/api/topics/{topic_id}/progress` | Immediately toggle a topic's completion status |
| `GET` | `/api/notes/day/{day_id}` | Fetch notes and actual study hours for a day |
| `PUT` | `/api/notes/day/{day_id}` | Update personal study notes and actual study hours |
| `GET` | `/api/analytics` | Dynamically calculated analytics, KPIs, and chart data |
| `GET` | `/api/settings` | Get reminder and notification preferences |
| `PUT` | `/api/settings` | Update reminder time, timezone, and notification flags |
| `GET` | `/api/settings/reminders/status` | Check server reminder status and next execution |
| `POST` | `/api/settings/reminders/test` | Dispatch test notification payload |
| `POST` | `/api/settings/notifications/subscribe` | Register browser Web Push subscription |

---

## 🗓️ 30-Day Curriculum Structure

- **Week 1: HLD Fundamentals (Days 1–7)**: Client-Server, Networking, REST APIs, WebSockets, Databases (SQL vs NoSQL), Database Scaling (Replication, Sharding), and Employee Management Architecture.
- **Week 2: Advanced HLD (Days 8–14)**: Caching (Hit/Miss/Write-Through), Eviction Policies (LRU/LFU), Load Balancing (Round Robin, Least Connections), CDNs, Reverse Proxies, Message Brokers (Kafka vs RabbitMQ), Reliability & CAP Theorem, and YouTube Scalable Architecture.
- **Week 3: LLD and Design Patterns (Days 15–21)**: OOP Primitives, Four Pillars, SOLID Principles, Creational Patterns (Singleton, Factory, Builder), Structural Patterns (Adapter, Composite, Decorator), Behavioral Patterns (Strategy, Command, State), and Parking Lot LLD Exercise.
- **Week 4: UML and Practical System Design (Days 22–30)**: Class Diagrams, Sequence Diagrams, Activity & Component Diagrams, Parking Lot & Library Management LLD, URL Shortener & YouTube HLD, Full Revision, and Mock Interviews.
#   s y s t e m _ d e s i g n  
 