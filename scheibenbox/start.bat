@echo off
cd /d "%~dp0"
title CVJM Scheibenbox
py -3 box.py %*
pause
