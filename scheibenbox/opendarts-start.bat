@echo off
title OpenDarts - Fenster offen lassen
echo OpenDarts startet. Dieses Fenster OFFEN lassen, hier nicht Strg+C druecken.
echo Danach im Browser oeffnen: http://localhost:8420
echo.
cd /d "%USERPROFILE%\opendarts"
powershell -ExecutionPolicy Bypass -File run.ps1
pause
