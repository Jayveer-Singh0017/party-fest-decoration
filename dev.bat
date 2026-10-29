@echo off
title Partyfest Decoration - Dev Server
echo ===================================================
echo Starting Partyfest Decoration Local Dev Server...
echo ===================================================
set "PATH=%PATH:C:\Program Files\nodejs\node_modules\npm\bin;=%"
"C:\Program Files\nodejs\npm.cmd" run dev
pause
