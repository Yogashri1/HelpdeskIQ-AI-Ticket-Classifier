@echo off
setlocal
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
    echo Run OPEN_SETUP.bat first.
    pause
    exit /b 1
)

echo Training HelpdeskIQ...
.venv\Scripts\python.exe -m src.explore
if errorlevel 1 goto failed
.venv\Scripts\python.exe -m src.train
if errorlevel 1 goto failed

echo.
echo Training completed. Restart the API after retraining.
pause
exit /b 0

:failed
echo.
echo Training failed. Check the error above.
pause
exit /b 1
