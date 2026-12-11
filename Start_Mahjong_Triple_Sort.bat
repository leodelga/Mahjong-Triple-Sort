@echo off
setlocal
cd /d "%~dp0"
title Mahjong Triple Sort - Local Server
where py.exe >nul 2>&1
if not errorlevel 1 (
    py -3 --version >nul 2>&1
    if not errorlevel 1 (
        py -3 "%~dp0serve_local.py" %*
        goto finished
    )
)
where python.exe >nul 2>&1
if not errorlevel 1 (
    python "%~dp0serve_local.py" %*
    goto finished
)
echo Python 3 was not found. Install Python 3 and try again.
echo https://www.python.org/downloads/
pause
exit /b 1

:finished
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
