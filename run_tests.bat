@echo off
setlocal
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
    echo Run OPEN_SETUP.bat first.
    pause
    exit /b 1
)

.venv\Scripts\python.exe -m pytest -q
if errorlevel 1 goto failed

echo.
echo All tests passed.
pause
exit /b 0

:failed
echo.
echo One or more tests failed. Review the output above.
pause
exit /b 1
