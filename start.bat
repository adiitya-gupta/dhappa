@echo off
title Dhappa
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js from https://nodejs.org and try again. & pause & exit /b 1)
if not exist node_modules\wrangler (echo Installing, this takes a few minutes the first time... & call npm install || (pause & exit /b 1))
set WRANGLER_SEND_METRICS=false
start "" cmd /c "timeout /t 12 >nul & start http://localhost:8787"
call npm start
pause
