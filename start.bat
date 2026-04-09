@echo off
echo Starting Billing System...
cd backend
start cmd /k "node index.js"
cd ../frontend
start cmd /k "npm run dev"
echo Servers are starting. Look for an open browser window or manually navigate to http://localhost:5173/
