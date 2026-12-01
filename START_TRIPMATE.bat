@echo off
setlocal

set "ROOT_DIR=%~dp0"

echo ============================================
echo   Starting TripMate - Smart Travel Planner
echo ============================================
echo.
echo [1/3] Starting Backend Server (Port 5000)...
start "TripMate Backend (Port 5000)" /D "%ROOT_DIR%backend" cmd /k npm start

echo [2/3] Starting Frontend Server (Port 5173)...
start "TripMate Frontend (Port 5173)" /D "%ROOT_DIR%frontend" cmd /k npm run dev

echo [3/3] Waiting briefly for servers to initialize...
timeout /t 5 /nobreak >nul

echo Opening http://localhost:5173/ in your default browser...
start "" "http://localhost:5173/"

echo.
echo Both TripMate windows are running.
echo Keep those windows open during your demo.
echo Press Ctrl+C in each server window when you want to stop them.
endlocal
