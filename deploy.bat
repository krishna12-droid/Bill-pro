@echo off
title BillPro - Live Deployment Setup
echo =======================================================
echo          BILLPRO AUTOMATED LIVE DEPLOYMENT
echo =======================================================
echo.
echo We will now deploy your app to live servers.
echo A browser window will pop up to log you in.
echo Please complete the login, then return to this window.
echo.
pause

echo.
echo =======================================================
echo Step 1: Deploying Backend to Railway
echo =======================================================
cd backend
echo Logging into Railway...
call railway login

echo.
echo Initializing Railway Project...
call railway init

echo.
echo Note: For the database, you need to add Postgres in your Railway Dashboard.
echo We are deploying the backend code now...
call railway up

echo.
echo =======================================================
echo Step 2: Deploying Frontend to Vercel
echo =======================================================
cd ../frontend
echo Logging into Vercel...
call vercel login

echo.
echo Deploying to Vercel (Production)...
call vercel --prod

echo.
echo =======================================================
echo DEPLOYMENT COMPLETE!
echo =======================================================
echo Check your Railway and Vercel dashboards for the live URLs.
echo Don't forget to add the DATABASE_URL in Railway settings,
echo and the VITE_API_URL in Vercel settings.
echo.
pause
