@echo off
echo ========================================
echo   TAZAFA Frontend Startup
echo ========================================
echo.

cd frontend

echo [1/2] Installing dependencies...
call npm install

echo.
echo [2/2] Starting development server...
echo.
echo Frontend will be available at:
echo   http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
