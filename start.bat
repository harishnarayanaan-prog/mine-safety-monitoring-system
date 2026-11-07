@echo off
title Smart Underground Mine Safety SCADA Platform Launcher
color 0B

echo ===============================================================================
echo   SMART UNDERGROUND MINE SAFETY MONITORING, DIGITAL TWIN & VENTILATION SCADA
echo ===============================================================================
echo.
echo [1/3] Verifying Python and Node toolchains...
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH! Please install Python 3.10+.
    pause
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH! Please install Node.js 18+.
    pause
    exit /b 1
)

echo [OK] Python and Node.js detected.
echo.
echo [2/3] Initializing SQLite database and seed records...
cd backend
python -m app.database.init_db
if errorlevel 1 (
    echo [WARNING] Database init returned a code, continuing...
)
cd ..

echo.
echo [3/3] Launching Backend FastAPI and Frontend Vite Dev Server...
echo.
echo - FastAPI Backend will run on: http://127.0.0.1:8000
echo - SCADA Digital Twin UI will run on: http://localhost:5173
echo.

start "Mine SCADA - Backend API" cmd /k "cd backend && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"
timeout /t 2 >nul
start "Mine SCADA - Frontend 3D Twin" cmd /k "cd frontend && npm run dev"

echo ===============================================================================
echo   Platform successfully launched in twin console windows!
echo   Open your browser at: http://localhost:5173
echo ===============================================================================
pause
