@echo off
setlocal
cd /d "%~dp0"
title HelpdeskIQ Launcher

cls
echo ============================================
echo             HelpdeskIQ Launcher
echo ============================================
echo.

if not exist ".venv\Scripts\python.exe" (
    echo [ERROR] Python environment not found.
    echo Please run OPEN_SETUP.bat first.
    goto :failed
)
if not exist "frontend\node_modules\vite\bin\vite.js" (
    echo [ERROR] Frontend packages are missing.
    echo Please run OPEN_SETUP.bat and wait until it completes.
    goto :failed
)
if not exist "artifacts\ticket_classifier.joblib" (
    echo [ERROR] Trained model not found.
    echo Please run train_model.bat first.
    goto :failed
)

".venv\Scripts\python.exe" -c "import fastapi, uvicorn, pandas, sklearn, joblib" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] One or more Python packages are missing.
    echo Run OPEN_SETUP.bat again and check its output.
    goto :failed
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm was not found. Install Node.js LTS and restart Windows Terminal.
    goto :failed
)

echo [OK] Setup checks passed.
echo.
echo Opening two server windows. Keep both open while using HelpdeskIQ.
echo.

REM /K deliberately keeps each server window open so startup errors remain visible.
start "HelpdeskIQ API - keep open" /D "%~dp0" cmd.exe /k ""%~dp0.venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"
start "HelpdeskIQ Dashboard - keep open" /D "%~dp0frontend" cmd.exe /k "npm run dev"

echo Waiting 6 seconds for the servers to start...
timeout /t 6 /nobreak

echo.
echo Dashboard:     http://127.0.0.1:5173
echo API health:    http://127.0.0.1:8000/api/health
echo API docs:      http://127.0.0.1:8000/docs
echo.
echo If the browser does not open, copy the Dashboard address above into Chrome.
echo If either server reports an error, its window will remain open. Read that error.
echo.
start "" http://127.0.0.1:5173

echo The launcher is finished. You can close this launcher window.
echo Do NOT close the two server windows until you finish using HelpdeskIQ.
echo.
pause
exit /b 0

:failed
echo.
echo HelpdeskIQ could not start. The error is shown above.
echo Fix the indicated issue, then run this file again.
echo.
pause
exit /b 1
