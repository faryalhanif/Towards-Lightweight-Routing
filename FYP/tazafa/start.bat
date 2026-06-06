@echo off
REM TAZAFA Quick Start Script for Windows
REM This script helps you start the development environment

echo 🦉 TAZAFA - Starting Development Environment
echo ==============================================
echo.

REM Check if .env files exist
if not exist "backend\.env" (
    echo ⚠️  Backend .env not found. Copying from .env.example...
    copy backend\.env.example backend\.env
    echo ✅ Created backend\.env - Please edit with your settings!
)

if not exist "frontend\.env" (
    echo ⚠️  Frontend .env not found. Copying from .env.example...
    copy frontend\.env.example frontend\.env
    echo ✅ Created frontend\.env
)

echo.
echo 📋 Pre-flight Checks:
echo --------------------

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found. Please install Python 3.9+ first.
    pause
    exit /b 1
) else (
    echo ✅ Python found
)

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install Node.js 18+ first.
    pause
    exit /b 1
) else (
    echo ✅ Node.js found
)

echo.
echo 🚀 Starting Services:
echo --------------------

REM Start backend
echo Starting backend...
cd backend

if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate
pip install -q -r requirements.txt

echo Backend starting on http://localhost:8000
start "TAZAFA Backend" cmd /k "venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

cd ..

REM Start frontend
echo Starting frontend...
cd frontend

if not exist "node_modules" (
    echo Installing npm dependencies...
    call npm install
)

echo Frontend starting on http://localhost:5173
start "TAZAFA Frontend" cmd /k "npm run dev"

cd ..

echo.
echo ✅ TAZAFA is starting!
echo ====================
echo.
echo 📍 Frontend: http://localhost:5173
echo 📍 Backend:  http://localhost:8000
echo 📍 API Docs: http://localhost:8000/docs
echo.
echo Two terminal windows have been opened.
echo Close them to stop the services.
echo.
pause
