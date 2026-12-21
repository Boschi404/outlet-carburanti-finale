@echo off
title Outlet Carburanti - Sito finale
cd /d "%~dp0"
echo Sito finale: http://localhost:3000/
echo Hub:        http://localhost:3000/it/hub
echo Admin:      http://localhost:3000/admin
echo.
npm run dev -- -p 3000
pause >nul
