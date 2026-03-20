@echo off
echo ========================================
echo Starting SignalVault Backend
echo ========================================
echo.

cd /d C:\Users\acer\Desktop\WEB\PrimeTrade.ai\signalvault\backend

echo Killing any existing process on port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do taskkill /PID %%a /F 2>nul

echo.
echo Starting backend server...
npm run dev
