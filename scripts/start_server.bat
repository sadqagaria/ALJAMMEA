@echo off
cd /d "%~dp0\.."
py scripts\start_server.py
if errorlevel 1 python scripts\start_server.py
pause
