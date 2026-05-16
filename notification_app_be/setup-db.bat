@echo off
REM Database Setup Script for AFFORDMED (Windows)
REM Run this batch file to initialize PostgreSQL database

setlocal enabledelayedexpansion

echo ===============================================
echo AFFORDMED Database Setup Script
echo ===============================================
echo.

REM Check if psql is installed
where psql >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Error: PostgreSQL (psql) not found!
    echo Please install PostgreSQL first:
    echo   https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

echo OK: PostgreSQL found
echo.

REM Get configuration from user
echo Enter PostgreSQL Configuration:
echo.

set /p DB_HOST="PostgreSQL Host (default: localhost): "
if "%DB_HOST%"=="" set DB_HOST=localhost

set /p DB_PORT="PostgreSQL Port (default: 5432): "
if "%DB_PORT%"=="" set DB_PORT=5432

set /p ADMIN_USER="PostgreSQL Admin User (default: postgres): "
if "%ADMIN_USER%"=="" set ADMIN_USER=postgres

echo.
set /p ADMIN_PASSWORD="PostgreSQL Admin Password: "

set /p DB_USER="New Database User (default: affordmed_user): "
if "%DB_USER%"=="" set DB_USER=affordmed_user

echo.
set /p DB_PASSWORD="New Database User Password: "

set /p DB_NAME="New Database Name (default: affordmed_db): "
if "%DB_NAME%"=="" set DB_NAME=affordmed_db

echo.
echo Configuration Summary:
echo   Host: %DB_HOST%
echo   Port: %DB_PORT%
echo   Database: %DB_NAME%
echo   User: %DB_USER%
echo.

set /p CONFIRM="Continue with this configuration? (y/n): "
if /i not "%CONFIRM%"=="y" (
    echo Setup cancelled.
    exit /b 0
)

echo.
echo ===============================================
echo Step 1: Creating database user...
echo ===============================================

REM Create temporary SQL file
(
echo CREATE USER %DB_USER% WITH PASSWORD '%DB_PASSWORD%';
echo ALTER ROLE %DB_USER% CREATEDB;
) > temp_create_user.sql

REM Run with error handling
setlocal
set PGPASSWORD=%ADMIN_PASSWORD%
psql -h %DB_HOST% -p %DB_PORT% -U %ADMIN_USER% -f temp_create_user.sql 2>nul
if %ERRORLEVEL% equ 0 (
    echo OK: User created
) else (
    echo NOTE: User might already exist
)
endlocal

del temp_create_user.sql 2>nul

echo.
echo ===============================================
echo Step 2: Creating database...
echo ===============================================

REM Create temporary SQL file
(
echo CREATE DATABASE %DB_NAME% OWNER %DB_USER%;
) > temp_create_db.sql

setlocal
set PGPASSWORD=%ADMIN_PASSWORD%
psql -h %DB_HOST% -p %DB_PORT% -U %ADMIN_USER% -f temp_create_db.sql 2>nul
if %ERRORLEVEL% equ 0 (
    echo OK: Database created
) else (
    echo NOTE: Database might already exist
)
endlocal

del temp_create_db.sql 2>nul

echo.
echo ===============================================
echo Step 3: Granting permissions...
echo ===============================================

REM Create temporary SQL file
(
echo GRANT ALL PRIVILEGES ON DATABASE %DB_NAME% TO %DB_USER%;
) > temp_grant_perms.sql

setlocal
set PGPASSWORD=%ADMIN_PASSWORD%
psql -h %DB_HOST% -p %DB_PORT% -U %ADMIN_USER% -d %DB_NAME% -f temp_grant_perms.sql 2>nul
endlocal

del temp_grant_perms.sql 2>nul

echo OK: Permissions granted

echo.
echo ===============================================
echo Step 4: Running schema migration...
echo ===============================================

if not exist "database-schema.sql" (
    echo Error: database-schema.sql not found!
    echo Please run this script from the notification_app_be directory
    pause
    exit /b 1
)

setlocal
set PGPASSWORD=%DB_PASSWORD%
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f database-schema.sql
endlocal

echo.
echo OK: Database schema created

echo.
echo ===============================================
echo Step 5: Verifying installation...
echo ===============================================

REM Create verification SQL
(
echo SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
echo SELECT COUNT(*) as view_count FROM information_schema.views WHERE table_schema = 'public';
) > temp_verify.sql

setlocal
set PGPASSWORD=%DB_PASSWORD%
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f temp_verify.sql
endlocal

del temp_verify.sql 2>nul

echo.
echo ===============================================
echo OK: Setup Complete!
echo ===============================================
echo.
echo Update your .env file with:
echo.
echo   DB_HOST=%DB_HOST%
echo   DB_PORT=%DB_PORT%
echo   DB_USER=%DB_USER%
echo   DB_PASSWORD=%DB_PASSWORD%
echo   DB_NAME=%DB_NAME%
echo.
echo Then start the server with: npm run dev
echo.

pause
