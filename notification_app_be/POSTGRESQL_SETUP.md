# PostgreSQL Database Setup Guide

## Overview

This document provides everything needed to set up and configure PostgreSQL for the AFFORDMED Vehicle Maintenance Scheduler.

## Prerequisites

1. **PostgreSQL** (version 12+)
   - [Download](https://www.postgresql.org/download/)
   - Installation guide varies by OS

2. **pgAdmin** or **psql** (PostgreSQL command line)
   - pgAdmin: Web-based database management tool
   - psql: Command-line interface

3. **Node.js** with PostgreSQL driver
   - `npm install pg` (already done in project)

## Installation

### Windows
```bash
# Download from postgresql.org
# Run installer with default settings
# During installation, set password for 'postgres' user
# Keep port as 5432 (default)
```

### macOS
```bash
brew install postgresql@15
brew services start postgresql@15
```

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

## Initial Setup

### 1. Create Database User

Open terminal/cmd and connect as postgres:

```bash
psql -U postgres
```

Then run:

```sql
CREATE USER affordmed_user WITH PASSWORD 'your_secure_password';
ALTER ROLE affordmed_user CREATEDB;
```

### 2. Create Database

```sql
CREATE DATABASE affordmed_db OWNER affordmed_user;
```

### 3. Grant Permissions

```sql
GRANT ALL PRIVILEGES ON DATABASE affordmed_db TO affordmed_user;
```

### 4. Exit PostgreSQL

```sql
\q
```

## Database Schema Setup

### Option A: Using SQL File (Recommended)

```bash
cd notification_app_be

# Connect to database and run schema script
psql -U affordmed_user -d affordmed_db -f database-schema.sql
```

### Option B: Manual Setup

1. Open pgAdmin or psql
2. Connect to `affordmed_db` as `affordmed_user`
3. Copy entire content of `database-schema.sql`
4. Execute in query editor

## Update .env Configuration

In `notification_app_be/.env`:

```env
# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=affordmed_user
DB_PASSWORD=your_secure_password
DB_NAME=affordmed_db

# Or use connection string format:
# DATABASE_URL=postgresql://affordmed_user:password@localhost:5432/affordmed_db
```

## Verify Installation

### Using psql

```bash
psql -U affordmed_user -d affordmed_db -c "\dt"
```

Expected output - shows all tables:
```
              List of relations
 Schema |        Name        | Type  |     Owner      
--------+--------------------+-------+----------------
 public | maintenance_schedules | table | affordmed_user
 public | notifications      | table | affordmed_user
 public | schedule_reminders | table | affordmed_user
 public | users              | table | affordmed_user
 public | vehicles           | table | affordmed_user
(5 rows)
```

### Using Node.js

Create `test-db.js`:

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  user: 'affordmed_user',
  password: 'your_password',
  host: 'localhost',
  port: 5432,
  database: 'affordmed_db'
});

pool.query('SELECT COUNT(*) FROM vehicles', (err, res) => {
  if (err) {
    console.error('Connection failed:', err);
  } else {
    console.log('Connected! Vehicles count:', res.rows[0].count);
  }
  pool.end();
});
```

Run:
```bash
node test-db.js
```

## Database Schema Summary

### 5 Tables Created:

1. **users** (Optional - for multi-user support)
   - Stores user accounts, roles, authentication
   - Can be NULL in other tables for single-user mode

2. **vehicles**
   - Vehicle inventory
   - 14 fields including license plate, mileage, owner
   - Links to users (optional)

3. **maintenance_schedules**
   - Scheduled maintenance tasks
   - Links to vehicles (required)
   - Status: pending, in-progress, completed, overdue, cancelled
   - Tracks costs and priorities

4. **schedule_reminders**
   - Reminders for upcoming maintenance
   - Links to schedules and vehicles
   - Email/SMS support
   - Retry logic with max_retries

5. **notifications**
   - User notifications for events
   - Links to users, schedules, vehicles
   - Read status tracking
   - Priority levels

### 6 Helpful Views Created:

1. `pending_schedules` - All pending maintenance
2. `overdue_schedules` - Overdue maintenance with days past
3. `upcoming_schedules` - Maintenance in next 30 days
4. `high_priority_schedules` - Only high-priority items
5. `maintenance_cost_summary` - Cost analytics by vehicle
6. `pending_reminders` - Reminders ready to send

## Key Database Features

### Foreign Keys & Cascades
```
vehicles (parent)
    ├─ maintenance_schedules (CASCADE delete)
    │   ├─ schedule_reminders (CASCADE delete)
    │   └─ notifications (SET NULL)
    └─ users (SET NULL)
```

### Indexes
- 19 indexes created for optimal query performance
- Indexes on commonly searched fields (status, dates, IDs)
- Composite indexes for complex queries

### Constraints
- UNIQUE constraints on license_plate, email
- NOT NULL constraints on required fields
- CHECK constraints on status values (implicit in app)
- FOREIGN KEY constraints with CASCADE

## Backup & Restore

### Backup Database

```bash
# Full database backup
pg_dump -U affordmed_user -d affordmed_db > backup.sql

# Binary format (faster for large databases)
pg_dump -U affordmed_user -d affordmed_db -F c > backup.dump
```

### Restore Database

```bash
# From SQL file
psql -U affordmed_user -d affordmed_db -f backup.sql

# From binary dump
pg_restore -U affordmed_user -d affordmed_db backup.dump
```

## Common psql Commands

```bash
# Connect to database
psql -U affordmed_user -d affordmed_db

# List tables
\dt

# List views
\dv

# Describe table
\d vehicles

# Run SQL file
\i path/to/file.sql

# Exit
\q
```

## Useful SQL Queries

### Check All Tables Exist
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

### Check Table Row Counts
```sql
SELECT 'vehicles' as table_name, COUNT(*) as rows FROM vehicles
UNION ALL
SELECT 'maintenance_schedules', COUNT(*) FROM maintenance_schedules
UNION ALL
SELECT 'schedule_reminders', COUNT(*) FROM schedule_reminders
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'users', COUNT(*) FROM users;
```

### Check Indexes
```sql
SELECT indexname, tablename 
FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY tablename;
```

### Check Active Connections
```sql
SELECT datname, usename, application_name, state 
FROM pg_stat_activity 
WHERE datname = 'affordmed_db';
```

## Troubleshooting

### "Connection refused" Error
- Verify PostgreSQL is running
- Check host/port in .env
- Default: localhost:5432

### "Authentication failed" Error
- Verify username and password
- Reset password: `ALTER USER affordmed_user WITH PASSWORD 'newpass';`
- Check .env has correct credentials

### "Database does not exist" Error
- Run database creation steps again
- Verify you're connected to correct postgres user

### "Table does not exist" Error
- Run database-schema.sql script
- Verify you're in correct database

### Port Already in Use
- PostgreSQL default port: 5432
- Check if another service uses port
- Or configure PostgreSQL to different port

## Security Best Practices

1. **Strong Password**
   ```sql
   ALTER USER affordmed_user WITH PASSWORD 'ComplexP@ssw0rd123!';
   ```

2. **Restrict Access**
   - Configure `pg_hba.conf` to limit connections
   - Use environment variables for credentials
   - Never commit .env to git

3. **Regular Backups**
   ```bash
   # Daily backup script
   pg_dump -U affordmed_user -d affordmed_db > backups/db-$(date +%Y%m%d).sql
   ```

4. **Principle of Least Privilege**
   - Only grant needed permissions
   - Don't use postgres superuser for app

5. **SSL/TLS in Production**
   - Enable PostgreSQL SSL
   - Force encrypted connections

## Integration with Node.js App

The app is pre-configured in `src/db/connection.js`:

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME
});
```

All database operations use this pool for:
- Connection pooling (reuses connections)
- Automatic retry logic
- Error handling
- Query execution

## Next Steps

1. ✓ Install PostgreSQL
2. ✓ Create user and database
3. ✓ Run database-schema.sql
4. ✓ Update .env with credentials
5. ✓ Start Node.js app: `npm run dev`
6. ✓ Test endpoints with curl/Postman

## Getting Help

### PostgreSQL Docs
- [Official PostgreSQL Docs](https://www.postgresql.org/docs/)
- [pgAdmin Web Interface Help](https://www.pgadmin.org/)

### Project Issues
- Check PHASE5_COMPLETE.md for API docs
- Review database-schema.sql for table definitions
- Check src/db/*.js files for query examples

## Success Checklist

- [ ] PostgreSQL installed
- [ ] Database `affordmed_db` created
- [ ] User `affordmed_user` created with password
- [ ] database-schema.sql executed
- [ ] All 5 tables exist
- [ ] All 6 views exist
- [ ] .env updated with DB credentials
- [ ] Connection test passes
- [ ] `npm run dev` starts without errors
- [ ] GET /api/vehicles returns 200 OK

All set! Ready to build and test the application.
