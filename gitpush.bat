@echo off
:: Batch script to commit and push changes to GitHub
set /p MSG=Enter commit message: 
git add .
git commit -m "%MSG%"
git push origin main
pause
