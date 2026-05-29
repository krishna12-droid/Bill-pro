@echo off
title Authentication Required
echo ==============================================
echo   Vercel & Railway Authentication
echo ==============================================
echo.
echo We need to connect your accounts to deploy.
echo.
echo 1. Logging into Vercel (Browser will open)...
call vercel login

echo.
echo 2. Logging into Railway (Browser will open)...
call railway login

echo.
echo ==============================================
echo Authentication complete! You can close this window.
echo Please reply "done" in the chat so I can deploy.
echo ==============================================
pause
