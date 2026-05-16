@echo off
REM Frontend Setup Script for AFFORDMED
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo Creating directory structure...
if not exist "src" mkdir src
if not exist "src\pages" mkdir src\pages
if not exist "src\components" mkdir src\components
if not exist "src\services" mkdir src\services
if not exist "public" mkdir public

echo Directories created successfully!
echo.
echo Next steps:
echo 1. Run: npm install
echo 2. Run: npm run dev
echo.
