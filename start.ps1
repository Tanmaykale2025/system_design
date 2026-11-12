# System Design 30-Day Learning Tracker - PowerShell Startup Script
# Automatically launches both FastAPI backend and Vite frontend.
# Pressing Ctrl+C gracefully stops both servers.

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

# Determine Python interpreter
$PythonExe = "python"
if (Test-Path "$ScriptDir\backend\venv\Scripts\python.exe") {
    $PythonExe = "$ScriptDir\backend\venv\Scripts\python.exe"
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  🚀 Starting System Design 30-Day Learning Tracker" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "• Root:     $ScriptDir"
Write-Host "• Python:   $PythonExe"
Write-Host "----------------------------------------------------------"

# Seed Database
Write-Host ">> [1/3] Verifying database and curriculum seed data..." -ForegroundColor Yellow
Set-Location "$ScriptDir\backend"
& $PythonExe seed.py

# Function to stop background processes
function Stop-TrackerServices {
    Write-Host "`n==========================================================" -ForegroundColor Red
    Write-Host "  🛑 Stopping servers and releasing ports..." -ForegroundColor Red
    Write-Host "==========================================================" -ForegroundColor Red
    if ($global:BackendProc -and -not $global:BackendProc.HasExited) {
        Write-Host "• Stopping Backend (PID $($global:BackendProc.Id))..."
        Stop-Process -Id $global:BackendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($global:FrontendProc -and -not $global:FrontendProc.HasExited) {
        Write-Host "• Stopping Frontend (PID $($global:FrontendProc.Id))..."
        Stop-Process -Id $global:FrontendProc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Host "✅ All servers stopped cleanly." -ForegroundColor Green
}

try {
    # Start Backend
    Write-Host ">> [2/3] Starting FastAPI Backend on http://localhost:8000..." -ForegroundColor Yellow
    Set-Location "$ScriptDir\backend"
    $global:BackendProc = Start-Process -FilePath $PythonExe -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" -WorkingDirectory "$ScriptDir\backend" -PassThru -NoNewWindow

    Start-Sleep -Seconds 2

    # Start Frontend
    Write-Host ">> [3/3] Starting Vite React Frontend on http://localhost:5173..." -ForegroundColor Yellow
    Set-Location "$ScriptDir\frontend"
    $global:FrontendProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "$ScriptDir\frontend" -PassThru -NoNewWindow

    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "  ✨ Services are LIVE and running:" -ForegroundColor Green
    Write-Host "  • Frontend:    http://localhost:5173" -ForegroundColor White
    Write-Host "  • Backend API: http://localhost:8000" -ForegroundColor White
    Write-Host "  • Swagger UI:  http://localhost:8000/api/docs" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "  Press [Ctrl+C] at any time to stop both servers." -ForegroundColor Gray
    Write-Host "==========================================================" -ForegroundColor Green

    # Wait indefinitely until interrupted
    while (-not $global:BackendProc.HasExited -and -not $global:FrontendProc.HasExited) {
        Start-Sleep -Seconds 1
    }
}
finally {
    Stop-TrackerServices
}
