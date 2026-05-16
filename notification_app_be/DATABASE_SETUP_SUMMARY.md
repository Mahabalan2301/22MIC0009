# PostgreSQL Database Setup - Complete Guide

## Files Created

1. **database-schema.sql** - Complete SQL schema (5 tables, 6 views, 19 indexes)
2. **POSTGRESQL_SETUP.md** - Detailed setup instructions
3. **DATABASE_SCHEMA_REFERENCE.md** - Quick reference for schema
4. **.env.example** - Template for environment variables
5. **.env** - Updated with PostgreSQL config options
6. **setup-db.sh** - Automated setup script (Linux/macOS)
7. **setup-db.bat** - Automated setup script (Windows)

## Quick Start (Windows)

### Step 1: Install PostgreSQL
```
Download: https://www.postgresql.org/download/windows/
Run installer, remember the postgres password
```

### Step 2: Run Setup Script
```cmd
cd notification_app_be
setup-db.bat
```

Follow prompts and enter:
- Host: `localhost`
- Port: `5432`
- Admin user: `postgres`
- Admin password: (from installation)
- New user: `affordmed_user`
- New user password: (choose secure password)
- Database: `affordmed_db`

### Step 3: Update .env
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=affordmed_user
DB_PASSWORD=your_password
DB_NAME=affordmed_db
```

### Step 4: Start Server
```cmd
npm run dev
```

---

## Quick Start (macOS/Linux)

### Step 1: Install PostgreSQL
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Linux (Ubuntu/Debian)
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

### Step 2: Run Setup Script
```bash
cd notification_app_be
chmod +x setup-db.sh
./setup-db.sh
```

### Step 3: Update .env
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=affordmed_user
DB_PASSWORD=your_password
DB_NAME=affordmed_db
```

### Step 4: Start Server
```bash
npm run dev
```

---

## Manual Setup (If Scripts Don't Work)

### 1. Create User
```bash
psql -U postgres
```

```sql
CREATE USER affordmed_user WITH PASSWORD 'your_password';
ALTER ROLE affordmed_user CREATEDB;
\q
```

### 2. Create Database
```bash
psql -U postgres
```

```sql
CREATE DATABASE affordmed_db OWNER affordmed_user;
\q
```

### 3. Import Schema
```bash
psql -U affordmed_user -d affordmed_db -f database-schema.sql
```

### 4. Verify
```bash
psql -U affordmed_user -d affordmed_db -c "\dt"
```

Should show 5 tables:
- maintenance_schedules
- notifications
- schedule_reminders
- users
- vehicles

---

## Database Structure Overview

### 5 Tables

```
users (optional - for multi-user support)
  └─ id, email, full_name, role, status, etc.

vehicles (vehicle inventory)
  └─ id, vehicle_name, license_plate, owner_name, etc.
     └─ linked to users (optional)

maintenance_schedules (scheduled tasks)
  └─ id, vehicle_id, maintenance_type, status, etc.
     └─ linked to vehicles (CASCADE delete)
     └─ can have many reminders

schedule_reminders (email/SMS reminders)
  └─ id, schedule_id, vehicle_id, reminder_type, status, etc.
     └─ linked to schedules and vehicles

notifications (user alerts)
  └─ id, user_id, schedule_id, vehicle_id, title, etc.
     └─ linked to users, schedules, vehicles
```

### 6 Views (Pre-built Queries)

1. **pending_schedules** - All pending maintenance
2. **overdue_schedules** - Late maintenance with days overdue
3. **upcoming_schedules** - Maintenance in next 30 days
4. **high_priority_schedules** - High-priority only
5. **maintenance_cost_summary** - Cost analytics by vehicle
6. **pending_reminders** - Reminders ready to send

### 19 Indexes

Optimized for performance on:
- Status queries
- Date range queries
- FK lookups
- Vehicle/schedule searches

---

## API Ready After Setup

Once database is set up and running, all these endpoints work:

### Vehicles
```
POST   /api/vehicles
GET    /api/vehicles
GET    /api/vehicles/:id
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id
```

### Schedules
```
POST   /api/schedules
GET    /api/schedules
GET    /api/schedules/:id
GET    /api/schedules/vehicle/:vehicleId
PUT    /api/schedules/:id
POST   /api/schedules/:id/complete
```

### Reminders
```
POST   /api/reminders
GET    /api/reminders/pending
GET    /api/reminders/upcoming?daysAhead=7
GET    /api/reminders/schedule/:scheduleId
```

### Status & Filtering
```
PUT    /api/schedules/:id/status
POST   /api/schedules/check-overdue
GET    /api/schedules/status/:status
GET    /api/schedules/search?filters&sort&pagination
```

---

## Troubleshooting

### "Connection refused"
- Check PostgreSQL is running
- Check host/port in .env

### "User/password incorrect"
- Verify username and password match
- Reset: `ALTER USER affordmed_user WITH PASSWORD 'newpass';`

### "Database does not exist"
- Run setup-db script again
- Or manually create with psql

### "Tables don't exist"
- Run: `psql -U affordmed_user -d affordmed_db -f database-schema.sql`

### "Port 5432 in use"
- Another PostgreSQL instance is running
- Change port in .env if needed

---

## File Reference

| File | Purpose |
|------|---------|
| database-schema.sql | SQL schema, tables, views, indexes |
| POSTGRESQL_SETUP.md | Detailed instructions |
| DATABASE_SCHEMA_REFERENCE.md | Quick query reference |
| .env.example | Config template |
| .env | Current configuration |
| setup-db.sh | Automated setup (Linux/macOS) |
| setup-db.bat | Automated setup (Windows) |

---

## Configuration Options

### Method 1: Individual Parameters (Recommended)
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=affordmed_user
DB_PASSWORD=your_password
DB_NAME=affordmed_db
```

### Method 2: Connection String
```env
DATABASE_URL=postgresql://affordmed_user:password@localhost:5432/affordmed_db
```

Both methods are supported in src/db/connection.js

---

## Security Tips

1. **Strong Password**: Min 12 characters with symbols
2. **Never Commit .env**: Add to .gitignore
3. **Production**: Use remote DB host, SSL, strong credentials
4. **Backups**: Regular pg_dump backups
5. **Permissions**: Use principle of least privilege

---

## Next Steps After Setup

1. ✓ Run setup script (or manual setup)
2. ✓ Update .env with credentials
3. ✓ Verify with: `psql -U affordmed_user -d affordmed_db -c "\dt"`
4. ✓ Start server: `npm run dev`
5. ✓ Test endpoints: `curl http://localhost:5000/api/vehicles`
6. ✓ Check logs for any DB errors

---

## Useful PostgreSQL Commands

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

---

## Example Queries

### Get all pending schedules
```sql
SELECT * FROM pending_schedules;
```

### Get cost summary by vehicle
```sql
SELECT * FROM maintenance_cost_summary;
```

### Get overdue schedules
```sql
SELECT * FROM overdue_schedules;
```

### Get pending reminders to send
```sql
SELECT * FROM pending_reminders;
```

---

## Backup & Restore

### Backup
```bash
pg_dump -U affordmed_user -d affordmed_db > backup.sql
```

### Restore
```bash
psql -U affordmed_user -d affordmed_db -f backup.sql
```

---

## Support

See these files for more help:
- **POSTGRESQL_SETUP.md** - Detailed guide
- **DATABASE_SCHEMA_REFERENCE.md** - Schema details
- **PHASE5_COMPLETE.md** - API overview
- **src/db/connection.js** - DB connection code

Everything is production-ready!
