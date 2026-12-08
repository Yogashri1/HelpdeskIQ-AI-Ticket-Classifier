@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo HelpdeskIQ - Windows setup
echo React dashboard + FastAPI + ML model
echo ============================================
echo.

set "PYTHON_LAUNCHER="
for %%V in (3.14 3.13 3.12 3.11) do (
    if not defined PYTHON_LAUNCHER (
        py -%%V --version >nul 2>&1
        if not errorlevel 1 set "PYTHON_LAUNCHER=py -%%V"
    )
)
if not defined PYTHON_LAUNCHER (
    python -c "import sys; raise SystemExit(0 if (3, 11) <= sys.version_info[:2] < (3, 15) else 1)" >nul 2>&1
    if not errorlevel 1 set "PYTHON_LAUNCHER=python"
)
if not defined PYTHON_LAUNCHER (
    echo Python 3.11, 3.12, 3.13 or 3.14 was not found.
    echo Install a supported Python version and enable the Python Launcher.
    goto failed
)

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js was not found. Install Node.js 20 or newer, then retry.
    goto failed
)
where npm >nul 2>&1
if errorlevel 1 (
    echo npm was not found. Reinstall Node.js with npm, then retry.
    goto failed
)

echo Python: %PYTHON_LAUNCHER%
%PYTHON_LAUNCHER% --version
echo Node:
node --version
echo npm:
call npm --version

echo.
echo [1/5] Creating the project virtual environment...
if not exist .venv\Scripts\python.exe (
    %PYTHON_LAUNCHER% -m venv .venv
    if errorlevel 1 goto failed
) else (
    echo Existing .venv found. Reusing it.
)

echo.
echo [2/5] Updating pip...
.venv\Scripts\python.exe -m pip install --upgrade pip
if errorlevel 1 goto failed

echo.
echo [3/5] Installing Python dependencies...
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
if errorlevel 1 goto failed

echo.
echo [4/5] Installing React dashboard dependencies...
cd /d "%~dp0frontend"
call npm install
if errorlevel 1 goto failed
cd /d "%~dp0"

echo.
echo [5/5] Training the ticket classifier...
.venv\Scripts\python.exe -m src.train
if errorlevel 1 goto failed

echo.
echo Setup completed.
echo Next: double-click run_app.bat.
echo To run the Python tests: double-click run_tests.bat.
pause
exit /b 0

:failed
echo.
echo Setup did not complete. Read the error above and fix the missing dependency.
pause
exit /b 1
