@echo off
echo Killing old backend process...
taskkill /PID 3552 /F >nul 2>&1
timeout /t 2 /nobreak >nul

echo Starting fresh backend server...
cd /d "C:\Users\acer\Desktop\WEB\PrimeTrade.ai\signalvault\backend"
npm run dev
pause