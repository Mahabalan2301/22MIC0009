# Database Schema Reference

## Quick Overview

5 tables + 6 views for complete vehicle maintenance system.

## Table Structures

### 1. users
```
id (PK)
email (UNIQUE)
password_hash
full_name
phone
role (user/admin)
status (active/inactive)
last_login
created_at, updated_at
```

**Purpose**: Multi-user system (optional)
**Indexes**: email, status

---

### 2. vehicles
```
id (PK)
vehicle_name
vehicle_type
license_plate (UNIQUE)
registration_date
mileage
fuel_type
engine_capacity
status (active/inactive/retired)
owner_name
contact_number
user_id (FK → users, nullable)
created_at, updated_at
```

**Purpose**: Vehicle inventory
**Indexes**: status, license_plate, user_id
**Relations**: 1 vehicle → many schedules

---

### 3. maintenance_schedules
```
id (PK)
vehicle_id (FK → vehicles, CASCADE)
maintenance_type
scheduled_date
completion_date (nullable)
started_at (nullable)
priority (low/medium/high)
status (pending/in-progress/completed/overdue/cancelled)
description
assigned_to
cost_estimate
actual_cost
notes
is_overdue (boolean)
cancellation_reason
created_at, updated_at
```

**Purpose**: Scheduled maintenance tasks
**Indexes**: vehicle_id, status, priority, scheduled_date, is_overdue
**Relations**: 1 schedule → many reminders/notifications

---

### 4. schedule_reminders
```
id (PK)
schedule_id (FK → maintenance_schedules, CASCADE)
vehicle_id (FK → vehicles, CASCADE)
reminder_type (email/sms)
reminder_date
sent_date (nullable)
sent (boolean)
recipient_email (nullable)
recipient_phone (nullable)
message
status (pending/sent/failed)
retry_count
max_retries (default 3)
created_at, updated_at
```

**Purpose**: Reminders for upcoming maintenance
**Indexes**: schedule_id, vehicle_id, status, reminder_date
**Relations**: Many reminders per schedule

---

### 5. notifications
```
id (PK)
user_id (FK → users, nullable, CASCADE)
schedule_id (FK → schedules, nullable, CASCADE)
vehicle_id (FK → vehicles, nullable, CASCADE)
notification_type
title
message
status (unread/read/archived)
priority (low/normal/high)
action_url
read_at (nullable)
expires_at (nullable)
created_at, updated_at
```

**Purpose**: User notifications for events
**Indexes**: user_id, status, created_at
**Relations**: Many notifications per user/schedule

---

## Views (SQL Queries)

### pending_schedules
```sql
SELECT all pending schedules with vehicle details
WHERE status = 'pending'
ORDER BY scheduled_date ASC
```

**Use**: Dashboard, upcoming work list

---

### overdue_schedules
```sql
SELECT overdue schedules with days_overdue calculation
WHERE status IN ('pending', 'in-progress')
AND scheduled_date < CURRENT_DATE
```

**Use**: Alerts, compliance reports

---

### upcoming_schedules
```sql
SELECT schedules in next 30 days with days_until
WHERE status = 'pending'
AND scheduled_date BETWEEN today AND today+30 days
```

**Use**: Planning, resource allocation

---

### high_priority_schedules
```sql
SELECT high-priority pending/in-progress schedules
WHERE priority = 'high'
AND status IN ('pending', 'in-progress')
```

**Use**: Priority dashboard, urgent work

---

### maintenance_cost_summary
```sql
SELECT cost analysis by vehicle:
- total_schedules
- completed_count
- pending_count
- total_spent (sum of actual_cost)
- total_estimated (sum of cost_estimate)
- avg_cost_per_maintenance
```

**Use**: Analytics, budgeting

---

### pending_reminders
```sql
SELECT reminders ready to send
WHERE status = 'pending'
AND reminder_date <= TODAY
```

**Use**: Reminder worker jobs

---

## Entity Relationships

```
                    ┌──────────────┐
                    │    users     │
                    └──────────────┘
                          ▲
                          │ (optional)
                          │ user_id
                    ┌──────────────┐
                    │   vehicles   │
                    └──────────────┘
                          │
            ┌─────────────┬┴─────────────┐
            │             │              │
            ▼ (FK)        ▼ (FK)         ▼ (FK)
   ┌──────────────────┐  ┌──────────────┐  ┌────────────────┐
   │ maintenance_     │  │notifications │  │  schedule_     │
   │  schedules       │  └──────────────┘  │  reminders     │
   └──────────────────┘         ▲           └────────────────┘
            │                   │                    │
            └───────────────────┘                    │
            (schedule_id FK)           (schedule_id FK, vehicle_id FK)
```

---

## Data Types Reference

| Type | Use | Example |
|------|-----|---------|
| SERIAL | Auto-increment ID | id |
| VARCHAR(n) | Text, limited length | email, vehicle_name |
| TEXT | Long text | description, message |
| DATE | Date only | scheduled_date |
| TIMESTAMP | Date + time | created_at |
| DECIMAL(10,2) | Money | cost_estimate |
| INTEGER | Whole numbers | mileage, retry_count |
| BOOLEAN | True/False | sent, is_overdue |

---

## Query Examples

### Get All Pending Schedules for Vehicle
```sql
SELECT * FROM maintenance_schedules 
WHERE vehicle_id = 5 
AND status = 'pending'
ORDER BY scheduled_date ASC;
```

### Get Overdue Schedules with Days Overdue
```sql
SELECT ms.*, v.vehicle_name,
CURRENT_DATE - ms.scheduled_date as days_overdue
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.scheduled_date < CURRENT_DATE
AND ms.status IN ('pending', 'in-progress');
```

### Get Total Cost by Vehicle
```sql
SELECT v.vehicle_name, 
SUM(ms.actual_cost) as total_cost,
COUNT(ms.id) as maintenance_count
FROM vehicles v
LEFT JOIN maintenance_schedules ms ON v.id = ms.vehicle_id
WHERE ms.status = 'completed'
GROUP BY v.id
ORDER BY total_cost DESC;
```

### Get Pending Reminders to Send
```sql
SELECT sr.*, ms.maintenance_type, v.vehicle_name
FROM schedule_reminders sr
JOIN maintenance_schedules ms ON sr.schedule_id = ms.id
JOIN vehicles v ON sr.vehicle_id = v.id
WHERE sr.status = 'pending'
AND sr.reminder_date <= CURRENT_DATE
ORDER BY sr.reminder_date ASC;
```

### Get User's Unread Notifications
```sql
SELECT * FROM notifications
WHERE user_id = 1
AND status = 'unread'
ORDER BY created_at DESC;
```

### Find High-Cost Maintenance (>5000)
```sql
SELECT v.vehicle_name, ms.*
FROM maintenance_schedules ms
JOIN vehicles v ON ms.vehicle_id = v.id
WHERE ms.cost_estimate > 5000
OR ms.actual_cost > 5000
ORDER BY COALESCE(ms.actual_cost, ms.cost_estimate) DESC;
```

---

## Constraints & Relationships

| Constraint | Tables | Action |
|-----------|--------|--------|
| UNIQUE | users(email) | Prevent duplicate emails |
| UNIQUE | vehicles(license_plate) | Prevent duplicate plates |
| FK | schedules→vehicles | CASCADE DELETE |
| FK | reminders→schedules | CASCADE DELETE |
| FK | reminders→vehicles | CASCADE DELETE |
| FK | notifications→users | CASCADE DELETE |
| FK | notifications→schedules | CASCADE DELETE |
| FK | notifications→vehicles | CASCADE DELETE |
| FK | vehicles→users | SET NULL (optional) |
| DEFAULT | status columns | 'active'/'pending' |
| DEFAULT | timestamps | CURRENT_TIMESTAMP |

---

## Status Values

### Vehicle Status
- `active` (default)
- `inactive`
- `retired`

### Schedule Status
- `pending` (default)
- `in-progress`
- `completed`
- `overdue`
- `cancelled`

### Reminder Status
- `pending` (default)
- `sent`
- `failed`

### Notification Status
- `unread` (default)
- `read`
- `archived`

### Priority
- `low`
- `medium` (default)
- `high`

---

## Indexes Created

Total: 19 indexes

### vehicles (3)
- status
- license_plate
- user_id

### maintenance_schedules (5)
- vehicle_id
- status
- priority
- scheduled_date
- is_overdue

### schedule_reminders (4)
- schedule_id
- vehicle_id
- status
- reminder_date

### notifications (3)
- user_id
- status
- created_at

### users (2)
- email
- status

**Purpose**: Optimize query performance on common search fields

---

## Cascade Behavior

When a **vehicle** is deleted:
- ❌ All maintenance_schedules are deleted
- ❌ All schedule_reminders are deleted
- ❌ Notifications are NOT deleted (SET NULL)

When a **schedule** is deleted:
- ❌ All schedule_reminders are deleted
- ❌ Notifications are NOT deleted (SET NULL)

When a **user** is deleted:
- ❌ Their notifications are deleted
- ✅ Their vehicles are NOT deleted (user_id → NULL)

---

## Performance Notes

1. **Indexes**: All status/date/FK columns indexed
2. **Pagination**: App enforces max 100 rows per page
3. **Views**: Pre-calculated complex queries
4. **Foreign Keys**: Enforce data integrity
5. **Connection Pool**: pg library uses connection pooling

---

## Backup Strategy

| Type | Frequency | Method |
|------|-----------|--------|
| Full | Daily | pg_dump (SQL) |
| Binary | Weekly | pg_dump -F c |
| Incremental | Hourly | WAL archiving (production) |

---

## Development vs Production

### Development
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=affordmed_user
DB_PASSWORD=dev_password
DB_NAME=affordmed_db
```

### Production
```env
DB_HOST=prod.example.com
DB_PORT=5432
DB_USER=affordmed_prod_user
DB_PASSWORD=<strong_password>
DB_NAME=affordmed_prod
DB_SSL=require
```

---

## Schema Version

- Created: 2026-05-16
- PostgreSQL: 12+
- Phases: A, B, C, D, E Complete
- Ready for: Development & Testing

All tables, views, and indexes are production-ready!
