#!/usr/bin/env bash

# System Design 30-Day Learning Tracker - Startup Script
# Automatically launches both FastAPI backend and Vite frontend.
# Pressing Ctrl+C gracefully stops both servers.

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

# Detect Python interpreter
if [ -f "$PROJECT_ROOT/backend/venv/Scripts/python.exe" ]; then
    PYTHON_EXE="$PROJECT_ROOT/backend/venv/Scripts/python.exe"
elif [ -f "$PROJECT_ROOT/backend/venv/bin/python" ]; then
    PYTHON_EXE="$PROJECT_ROOT/backend/venv/bin/python"
elif command -v python3 &> /dev/null; then
    PYTHON_EXE="python3"
elif command -v python &> /dev/null; then
    PYTHON_EXE="python"
else
    echo "❌ Error: Python not found. Please install Python or set up backend/venv."
    exit 1
fi

echo "=========================================================="
echo "  🚀 Starting System Design 30-Day Learning Tracker"
echo "=========================================================="
echo "• Root:     $PROJECT_ROOT"
echo "• Python:   $PYTHON_EXE"
echo "----------------------------------------------------------"

# Ensure database is seeded
echo ">> [1/3] Verifying database and curriculum seed data..."
(cd "$PROJECT_ROOT/backend" && "$PYTHON_EXE" seed.py)

# Cleanup handler for when user ends the script (Ctrl+C)
cleanup() {
    echo ""
    echo "=========================================================="
    echo "  🛑 Stopping servers and releasing ports..."
    echo "=========================================================="
    trap - SIGINT SIGTERM EXIT

    if [ -n "$FRONTEND_PID" ]; then
        echo "• Stopping Frontend (PID $FRONTEND_PID)..."
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi

    if [ -n "$BACKEND_PID" ]; then
        echo "• Stopping Backend (PID $BACKEND_PID)..."
        kill "$BACKEND_PID" 2>/dev/null || true
    fi

    # Windows Git Bash fallback to ensure child processes are terminated
    if command -v taskkill &> /dev/null; then
        taskkill //F //T //PID "$BACKEND_PID" 2>/dev/null || true
        taskkill //F //T //PID "$FRONTEND_PID" 2>/dev/null || true
    fi

    echo "✅ All servers stopped cleanly. Goodbye!"
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# Start backend
echo ">> [2/3] Starting FastAPI Backend on http://localhost:8000..."
(cd "$PROJECT_ROOT/backend" && "$PYTHON_EXE" -m uvicorn app.main:app --host 0.0.0.0 --port 8000) &
BACKEND_PID=$!

# Brief pause to let backend bind port
sleep 1.5

# Start frontend
echo ">> [3/3] Starting Vite React Frontend on http://localhost:5173..."
(cd "$PROJECT_ROOT/frontend" && npm run dev) &
FRONTEND_PID=$!

echo "=========================================================="
echo "  ✨ Services are LIVE and running:"
echo "  • Frontend:    http://localhost:5173"
echo "  • Backend API: http://localhost:8000"
echo "  • Swagger UI:  http://localhost:8000/api/docs"
echo "=========================================================="
echo "  Press [Ctrl+C] at any time to stop both servers."
echo "=========================================================="

# Keep alive and wait for termination signal
wait
