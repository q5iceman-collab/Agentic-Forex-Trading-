@echo off
title FX Command Center v2 - Paper / Simulation
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python run_local.py
  goto :eof
)
where py >nul 2>nul
if %errorlevel%==0 (
  py run_local.py
  goto :eof
)
echo Python 3 was not found. Install the free Python 3 from python.org,
echo or just double-click index.html and use Load Packet or Paste JSON.
pause
