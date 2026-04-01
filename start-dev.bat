@echo off
echo =========================================
echo  LinkedIn Growth Dashboard - Dev Mode
echo =========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/3] Starting Backend server...
echo       Database: SQLite (no setup needed!)
echo       API: http://localhost:5050
start "Backend Server" cmd /k "cd Backend && echo Starting... && npm run dev"

REM Wait for backend to initialize
echo       Waiting for backend to start (5 seconds)...
timeout /t 5 /nobreak > nul

echo.
echo [2/3] Starting Frontend server...
echo       Web: http://localhost:3000
start "Frontend Server" cmd /k "cd Frontend && echo Starting... && npm run dev"

echo.
echo [3/3] Servers starting...
echo.
echo =========================================
echo  ✅ Backend: http://localhost:5050 (API)
echo  ✅ Frontend: http://localhost:3000 (UI)
echo =========================================
echo.
echo  Next Steps:
echo  1. Open browser: http://localhost:3000
echo  2. Use "Add New Profiles" card in Growth Hub
echo  3. Remember to "Allow Popups" for batch launching!
echo.
echo  To stop servers:
echo  - Close the command windows
echo  - Or press Ctrl+C in each window
echo.
echo =========================================
echo.

REM Open browser after a short delay
timeout /t 3 /nobreak > nul
start http://localhost:3000

echo Press any key to exit this window...
pause > nul
