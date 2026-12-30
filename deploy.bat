@echo off
title Put Dhappa online
cd /d "%~dp0"
if not exist node_modules\wrangler (call npm install || (pause & exit /b 1))
echo Step 1 of 2: a browser page will open. Sign in to Cloudflare and click Allow.
call npx wrangler whoami | findstr /i "not authenticated" >nul && call npx wrangler login
echo Step 2 of 2: publishing the app and the server...
call npm run deploy
echo.
echo Your link is the https address ending in pages.dev above.
pause
