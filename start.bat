@echo off
title BillPro - Professional Billing System
echo ==========================================
echo  BillPro - Professional Billing System
echo ==========================================
echo.
echo Starting backend server on port 5000...
start cmd /k "title BillPro Backend && cd /d "%~dp0backend" && node index.js"
timeout /t 2 /nobreak > nul
echo Starting frontend on port 5173...
start cmd /k "title BillPro Frontend && cd /d "%~dp0frontend" && npm run dev"
timeout /t 3 /nobreak > nul
echo.
echo ==========================================
echo  BillPro is starting!
echo  Open your browser and go to:
echo  http://localhost:5173
echo.
echo  Admin Login:   admin123
echo  Billing Login: billing123
echo ==========================================
start "" "http://localhost:5173"
