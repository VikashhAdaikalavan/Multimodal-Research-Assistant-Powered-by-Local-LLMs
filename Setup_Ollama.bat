@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Setup_Ollama.ps1"
set "result=%ERRORLEVEL%"
pause
exit /b %result%
