@echo off
setlocal

echo ==========================================================
echo   Starting System Design 30-Day Learning Tracker
echo ==========================================================

cd /d "%~dp0"

REM Find Python interpreter
if exist "backend\venv\Scripts\python.exe" (
    set "PYTHON_EXE=backend\venv\Scripts\python.exe"
) else (
    set "PYTHON_EXE=python"
)

REM Verify database
echo [1/3] Verifying database...
%PYTHON_EXE% backend\seed.py

echo [2/3] Starting Backend and Frontend...
echo ==========================================================
echo   - Frontend:    http://localhost:5173
echo   - Backend API: http://localhost:8000
echo   - Swagger UI:  http://localhost:8000/api/docs
echo ==========================================================
echo   Press Ctrl+C to stop servers when done.
echo ==========================================================

REM Launch with PowerShell runner for clean Ctrl+C trap
powershell -ExecutionPolicy Bypass -File "%~dp0start.ps1"
