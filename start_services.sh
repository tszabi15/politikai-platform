#!/bin/bash
# Politikai Platform Service Runner (Native)
set -e

PROJECT_ROOT=$(pwd)

echo "Cleaning up existing processes..."
fuser -k 8000/tcp 2>/dev/null || true
fuser -k 4200/tcp 2>/dev/null || true
pkill -f uvicorn 2>/dev/null || true
pkill -f "ng serve" 2>/dev/null || true

echo "Starting Backend..."
export $(grep -v '^#' .env | xargs)
cd "$PROJECT_ROOT/backend"
nohup ./venv/bin/python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload > backend_native.log 2>&1 &
echo "Backend PID: $!"

echo "Starting Frontend..."
cd "$PROJECT_ROOT/frontend"
nohup npm start -- --host 0.0.0.0 --poll 2000 > frontend_native.log 2>&1 &
echo "Frontend PID: $!"

echo "Services are starting in the background. Check logs in backend/backend_native.log and frontend/frontend_native.log"
