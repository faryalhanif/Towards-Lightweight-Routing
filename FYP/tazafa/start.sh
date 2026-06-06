#!/bin/bash

# TAZAFA Quick Start Script
# This script helps you start the development environment

echo "🦉 TAZAFA - Starting Development Environment"
echo "=============================================="
echo ""

# Check if .env files exist
if [ ! -f "backend/.env" ]; then
    echo "⚠️  Backend .env not found. Copying from .env.example..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env - Please edit with your settings!"
fi

if [ ! -f "frontend/.env" ]; then
    echo "⚠️  Frontend .env not found. Copying from .env.example..."
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env"
fi

echo ""
echo "📋 Pre-flight Checks:"
echo "--------------------"

# Check PostgreSQL
if command -v psql &> /dev/null; then
    if pg_isready &> /dev/null; then
        echo "✅ PostgreSQL is running"
    else
        echo "❌ PostgreSQL is not running. Please start it:"
        echo "   macOS: brew services start postgresql"
        echo "   Linux: sudo systemctl start postgresql"
        exit 1
    fi
else
    echo "❌ PostgreSQL not found. Please install it first."
    exit 1
fi

# Check Redis
if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo "✅ Redis is running"
    else
        echo "❌ Redis is not running. Please start it:"
        echo "   macOS: brew services start redis"
        echo "   Linux: sudo systemctl start redis"
        exit 1
    fi
else
    echo "❌ Redis not found. Please install it first."
    exit 1
fi

# Check Ollama
if command -v ollama &> /dev/null; then
    if curl -s http://localhost:11434 &> /dev/null; then
        echo "✅ Ollama is running"
    else
        echo "⚠️  Ollama is not running. Starting it..."
        ollama serve &
        sleep 2
    fi
else
    echo "❌ Ollama not found. Please install it from https://ollama.ai"
    exit 1
fi

# Check Python
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 found"
else
    echo "❌ Python 3 not found. Please install it first."
    exit 1
fi

# Check Node.js
if command -v node &> /dev/null; then
    echo "✅ Node.js found"
else
    echo "❌ Node.js not found. Please install it first."
    exit 1
fi

echo ""
echo "🚀 Starting Services:"
echo "--------------------"

# Start backend
echo "Starting backend..."
cd backend
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

echo "Backend starting on http://localhost:8000"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

cd ..

# Start frontend
echo "Starting frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
fi

echo "Frontend starting on http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "✅ TAZAFA is starting!"
echo "===================="
echo ""
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend:  http://localhost:8000"
echo "📍 API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for Ctrl+C
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
