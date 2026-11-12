<div align="center">

# System Design 30-Day Learning Tracker

**A full-stack web app to plan, study and track a 30-day journey through High-Level Design, Low-Level Design, design patterns and real-world distributed systems.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Features](#features) · [Tech Stack](#tech-stack) · [Quick Start](#quick-start) · [Project Structure](#project-structure) · [API Reference](#api-reference) · [Testing](#testing) · [Curriculum](#30-day-curriculum)

</div>

---

## Overview

The tracker turns a 30-day system design study plan into an interactive dashboard. Each day has a focused topic list, a timed study schedule, notes, practice material and progress tracking. Analytics and reminders keep the streak going.

- **3.5 hours per day** across four sessions: concept learning, deep dive, practical implementation and revision.
- **30 days** split across HLD fundamentals, advanced HLD, LLD with design patterns, and UML with practical designs.
- **Real-time updates** over WebSockets, with data persisted through a REST API.

---

## Features

### Dashboard
- Advent-calendar style cards for all 30 days.
- Each card shows a day badge, an `HLD` or `LLD` category tag, the planned duration, a live progress bar and a status badge (`Upcoming`, `Not Started`, `In Progress`, `Completed`, `Missed`).
- Active learning streak counter.

### Daily Learning Page (`/day/:dayNumber`)
- Topic checkboxes that save to the database immediately, with automatic completion percentage.
- Confetti when a day reaches 100%.
- Four-session hourly timetable, plus the day's milestone and expected outcomes.
- Homework tracking and a per-day quiz.
- Personal study notes and actual study hours logging.
- Previous and next day navigation.

### Analytics and Reports (`/reports`)
- Six KPI cards: total, completed and remaining topics, overall completion, completed days and actual study hours.
- Recharts visualisations:
  - Completed vs remaining topics (donut)
  - Weekly progress (bar)
  - Topics completed per day (bar)
  - HLD vs LLD progress comparison
  - Actual study hours against the 3.5 h target
- Prioritised pending topics and a missed-days catch-up list.

### Reminders (`/reminders`)
- Browser notification permission handling and Web Push through a service worker (`sw.js`).
- Configurable reminder time (default `20:00`) and timezone (default `Asia/Kolkata`).
- Triggers for incomplete tasks, missed days and weekly digests.
- "Send Test Notification" button.

### Accounts and Admin
- JWT authentication with register, login and a one-click demo account.
- Admin dashboard (`/admin`) with user list, per-user detail and platform stats.

### Experience
- Dark and light themes with system preference detection and persistence.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide React, canvas-confetti |
| **Backend** | Python 3.10+, FastAPI, SQLAlchemy 2.0, Pydantic v2, JWT (PyJWT), bcrypt, WebSockets |
| **Database** | PostgreSQL 15 (Docker) or SQLite (zero-config local default) |
| **DevOps** | Docker, Docker Compose, multi-stage builds, Nginx |
| **Testing** | Pytest and HTTPX (backend), Vitest (frontend) |

---

## Quick Start

### Prerequisites

| Option | Requires |
|---|---|
| Docker | Docker with Compose v2 |
| Local | Python 3.10+, Node.js 18+ and npm |

### Option 1: Docker Compose

```bash
git clone https://github.com/Tanmaykale2025/system_design.git
cd system_design

cp .env.example .env
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Swagger UI | http://localhost:8000/api/docs |
| ReDoc | http://localhost:8000/api/redoc |

### Option 2: One-command local start

From the repository root:

```bash
# macOS / Linux / Git Bash
bash start.bash
```

```powershell
# Windows
.\start.ps1      # or double-click start.bat
```

The script seeds the database, starts the API on `http://localhost:8000` and the frontend on `http://localhost:5173`. Press `Ctrl+C` to stop both.

### Option 3: Manual setup

**Backend**

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
python seed.py                         # populate the 30-day curriculum (SQLite by default)
uvicorn app.main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev                            # http://localhost:5173, proxies /api to :8000
```

### Configuration

Copy `.env.example` to `.env`. Key variables:

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Database connection string | PostgreSQL in Docker, SQLite locally |
| `DEFAULT_TIMEZONE` | Default reminder timezone | `Asia/Kolkata` |
| `BACKEND_PORT` / `FRONTEND_PORT` | Published ports | `8000` / `3000` |
| `JWT_SECRET_KEY` | Token signing secret | **Set your own for any non-local deployment** |

---

## Project Structure

```text
system_design/
├── docker-compose.yml        # Postgres + backend + frontend orchestration
├── .env.example              # Environment template
├── start.bash | .ps1 | .bat  # One-command local startup
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── seed.py               # CLI seeding script
│   ├── app/
│   │   ├── main.py           # FastAPI app, CORS, WebSocket, startup seeding
│   │   ├── core/             # Config, auth, security, logging, WebSocket manager
│   │   ├── database/         # Session, migrations, 30-day curriculum content
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── repositories/     # Data access layer
│   │   ├── services/         # Business logic, streaks, reminders
│   │   └── routers/          # auth, days, topics, learning, notes, analytics, settings, admin
│   └── tests/
│       └── test_api.py       # API integration tests
│
└── frontend/
    ├── Dockerfile            # Multi-stage build served by Nginx
    ├── nginx.conf            # SPA routing and API reverse proxy
    ├── public/sw.js          # Web Push service worker
    └── src/
        ├── pages/            # Home, DailyLearning, Reports, Reminders, Admin
        ├── components/       # Day cards, progress bars, timeline, practice panel, auth modal
        ├── context/          # Auth and realtime (WebSocket) providers
        ├── hooks/            # Theme and notification hooks
        ├── layouts/          # Main layout
        ├── services/         # Typed API client
        ├── types/            # TypeScript models
        └── utils/            # Status tokens, confetti, formatters
```

---

## API Reference

All endpoints are prefixed with `/api`. Interactive documentation is available at `/api/docs`.

| Area | Method | Endpoint | Description |
|---|---|---|---|
| Health | `GET` | `/health` | Health check |
| Auth | `POST` | `/auth/register` | Create an account |
| | `POST` | `/auth/login` | Log in and receive a JWT |
| | `GET` | `/auth/me` | Current user |
| | `GET` | `/auth/demo-credentials` | Demo account credentials |
| Days | `GET` | `/days` | Dashboard overview with all 30 day summaries |
| | `GET` | `/days/{day_number}` | Full day detail: sessions, topics, notes |
| Topics | `GET` | `/topics/day/{day_id}` | Topics for a day |
| | `PATCH` | `/topics/{topic_id}/progress` | Toggle topic completion |
| Learning | `PATCH` | `/learning/homework/{homework_id}/progress` | Update homework progress |
| | `POST` | `/learning/day/{day_number}/quiz` | Submit a day's quiz |
| Notes | `GET` `PUT` `DELETE` | `/notes/day/{day_id}` | Read, save or clear notes and study hours |
| Analytics | `GET` | `/analytics` | KPIs and chart data |
| Settings | `GET` `PUT` | `/settings` | Reminder and notification preferences |
| | `GET` | `/settings/reminders/status` | Reminder status and next run |
| | `POST` | `/settings/reminders/test` | Send a test notification |
| | `POST` | `/settings/notifications/subscribe` | Register a Web Push subscription |
| Admin | `GET` | `/admin/users`, `/admin/users/{user_id}`, `/admin/stats` | Admin-only user and platform data |
| Realtime | `WS` | `/ws`, `/api/ws` | Live update channel |

---

## Testing

**Backend** (16 tests covering health, dashboard, day detail, topic progress, notes, analytics and settings):

```bash
cd backend
python -m pytest tests/ -v
```

**Frontend** (Vitest):

```bash
cd frontend
npx vitest run
```

---

## 30-Day Curriculum

| Week | Days | Focus | Highlights |
|---|---|---|---|
| **1** | 1–7 | HLD fundamentals | Client-server, networking, REST, WebSockets, SQL vs NoSQL, replication, sharding |
| **2** | 8–14 | Advanced HLD | Caching and eviction (LRU/LFU), load balancing, CDNs, reverse proxies, Kafka vs RabbitMQ, CAP theorem, YouTube architecture |
| **3** | 15–21 | LLD and design patterns | OOP, SOLID, creational, structural and behavioural patterns, Parking Lot exercise |
| **4** | 22–30 | UML and practical design | Class, sequence, activity and component diagrams, Parking Lot and Library Management LLD, URL Shortener and YouTube HLD, revision, mock interviews |

---

## Contributing

Issues and pull requests are welcome. For larger changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes and push the branch
4. Open a pull request

---

<div align="center">

Built for learning system design, one day at a time.

</div>
