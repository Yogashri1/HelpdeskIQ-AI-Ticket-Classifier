@echo off
setlocal
cd /d "%~dp0"
title HelpdeskIQ Setup - Persistent Window

echo ============================================
echo   HelpdeskIQ - Persistent Setup Launcher
echo ============================================
echo.
echo This window is designed to stay open so setup errors remain visible.
echo.

cmd.exe /k call "%~dp0setup_windows.bat"
