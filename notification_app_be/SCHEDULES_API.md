# Maintenance Schedule API Documentation

## Step B: Maintenance Schedule Creation & Management

Complete Maintenance Schedule CRUD system with comprehensive logging and features for managing vehicle maintenance schedules.

## API Endpoints

### 1. Create Maintenance Schedule
```
POST /api/schedules
Content-Type: application/json

{
  "vehicle_id": 1,
  "maintenance_type": "Oil Change",
  "scheduled_date": "2026-06-15",
  "priority": "high",
  "description": "Regular 5000km oil change service",
  "assigned_to": "John's Automotive",
  "cost_estimate": 5000.00,
  "notes": "Use synthetic oil only"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Maintenance schedule created successfully",
  "data": {
    "id": 1,
    "vehicle_id": 1,
    "maintenance_type": "Oil Change",
    "scheduled_date": "2026-06-15",
    "completion_date": null,
    "priority": "high",
    "status": "pending",
    "description": "Regular 5000km oil change service",
    "assigned_to": "John's Automotive",
    "cost_estimate": "5000.00",
    "actual_cost": null,
    "notes": "Use synthetic oil only",
    "created_at": "2026-05-16T10:45:00Z",
    "updated_at": "2026-05-16T10:45:00Z"
  }
}
```

**Logs Generated:**
- `[INFO] [route] POST /api/schedules called`
- `[INFO] [schedule-controller] Create schedule request received`
- `[INFO] [schedule-db] Creating maintenance schedule`
- `[INFO] [schedule-db] Maintenance schedule created successfully`
- `[INFO] [schedule-service] Schedule created successfully`
- `[INFO] [schedule-controller] Schedule created successfully`

---

### 2. Get All Schedules
```
GET /api/schedules?vehicle_id=1&priority=high&maintenance_type=Oil+Change&status=pending
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Maintenance schedules retrieved successfully",
  "count": 2,
  "data": [
    {
      "id": 1,
      "vehicle_id": 1,
      "maintenance_type": "Oil Change",
      "scheduled_date": "2026-06-15",
      "priority": "high",
      "status": "pending",
      ...
    },
    {
      "id": 2,
      "vehicle_id": 1,
      "maintenance_type": "Tire Rotation",
      "scheduled_date": "2026-07-20",
      "priority": "medium",
      "status": "pending",
      ...
    }
  ]
}
```

**Query Parameters:**
- `vehicle_id` - Filter by vehicle ID
- `priority` - Filter by priority (low, medium, high)
- `maintenance_type` - Filter by maintenance type
- `status` - Filter by status (default: pending)

---

### 3. Get Schedule by ID
```
GET /api/schedules/1
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Schedule retrieved successfully",
  "data": {
    "id": 1,
    "vehicle_id": 1,
    "maintenance_type": "Oil Change",
    "scheduled_date": "2026-06-15",
    "priority": "high",
    "status": "pending",
    ...
  }
}
```

---

### 4. Get Schedules for a Vehicle
```
GET /api/schedules/vehicle/1?status=pending
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Vehicle schedules retrieved successfully",
  "count": 3,
  "data": [
    {
      "id": 1,
      "vehicle_id": 1,
      "maintenance_type": "Oil Change",
      "scheduled_date": "2026-06-15",
      ...
    },
    ...
  ]
}
```

**Query Parameters:**
- `status` - Filter by status (default: pending)

---

### 5. Update Schedule
```
PUT /api/schedules/1
Content-Type: application/json

{
  "priority": "medium",
  "scheduled_date": "2026-06-20",
  "assigned_to": "Premium Service Center",
  "cost_estimate": 5500.00
}
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Schedule updated successfully",
  "data": {
    "id": 1,
    "vehicle_id": 1,
    "priority": "medium",
    "scheduled_date": "2026-06-20",
    "assigned_to": "Premium Service Center",
    "cost_estimate": "5500.00",
    "updated_at": "2026-05-16T11:30:00Z",
    ...
  }
}
```

**Logs Generated:**
- `[INFO] [route] PUT /api/schedules/:id called`
- `[INFO] [schedule-controller] Update schedule request received`
- `[INFO] [schedule-db] Updating schedule`
- `[INFO] [schedule-db] Schedule updated successfully`
- `[INFO] [schedule-controller] Schedule updated successfully`

---

### 6. Complete Schedule
```
POST /api/schedules/1/complete
Content-Type: application/json

{
  "actual_cost": 5200.00
}
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Schedule completed successfully",
  "data": {
    "id": 1,
    "vehicle_id": 1,
    "maintenance_type": "Oil Change",
    "scheduled_date": "2026-06-15",
    "completion_date": "2026-06-15",
    "status": "completed",
    "actual_cost": "5200.00",
    "updated_at": "2026-05-16T12:00:00Z",
    ...
  }
}
```

**Logs Generated:**
- `[INFO] [route] POST /api/schedules/:id/complete called`
- `[INFO] [schedule-controller] Complete schedule request received`
- `[INFO] [schedule-db] Completing schedule`
- `[INFO] [schedule-db] Schedule completed successfully`
- `[INFO] [schedule-controller] Schedule completed successfully`

---

## Error Handling & Validation

### Missing Required Fields
```
POST /api/schedules
{
  "vehicle_id": 1
  // Missing: maintenance_type, scheduled_date
}
```

**Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Missing required fields: vehicle_id, maintenance_type, scheduled_date"
}
```

**Logs Generated:**
- `[WARN] [schedule-controller] Missing required fields for schedule creation`

---

### Invalid Vehicle ID
```
POST /api/schedules
{
  "vehicle_id": "abc",
  "maintenance_type": "Oil Change",
  "scheduled_date": "2026-06-15"
}
```

**Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Invalid vehicle_id format"
}
```

**Logs Generated:**
- `[WARN] [schedule-controller] Invalid vehicle ID format`

---

### Invalid Date Format
```
POST /api/schedules
{
  "vehicle_id": 1,
  "maintenance_type": "Oil Change",
  "scheduled_date": "06/15/2026"
}
```

**Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Invalid date format. Use YYYY-MM-DD"
}
```

**Logs Generated:**
- `[WARN] [schedule-controller] Invalid date format`

---

### Schedule Not Found
```
GET /api/schedules/999
```

**Response (404 - Not Found):**
```json
{
  "success": false,
  "error": "Schedule not found"
}
```

**Logs Generated:**
- `[WARN] [schedule-controller] Schedule not found`

---

## Database Schema

### maintenance_schedules table
```sql
CREATE TABLE maintenance_schedules (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL,
  maintenance_type VARCHAR(100) NOT NULL,
  scheduled_date DATE NOT NULL,
  completion_date DATE,
  priority VARCHAR(50) DEFAULT 'medium',
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  assigned_to VARCHAR(255),
  cost_estimate DECIMAL(10, 2),
  actual_cost DECIMAL(10, 2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);
```

**Fields:**
- `id` - Primary key
- `vehicle_id` - Reference to vehicles table (CASCADE delete)
- `maintenance_type` - Type of maintenance (Oil Change, Tire Rotation, etc.)
- `scheduled_date` - When maintenance is scheduled
- `completion_date` - When maintenance was completed
- `priority` - Priority level (low, medium, high)
- `status` - Current status (pending, completed, cancelled)
- `description` - Detailed description of work
- `assigned_to` - Service center/mechanic name
- `cost_estimate` - Estimated cost
- `actual_cost` - Actual cost after completion
- `notes` - Additional notes/instructions
- `created_at` - Created timestamp
- `updated_at` - Last updated timestamp

---

## Priority Levels

- **high** - Urgent maintenance (safety critical)
- **medium** - Regular maintenance (default)
- **low** - Optional/preventive maintenance

---

## Status Values

- **pending** - Scheduled, not yet completed (default)
- **completed** - Maintenance completed
- **cancelled** - Schedule cancelled

---

## Implementation Pattern

Same 4-layer pattern as Vehicle CRUD:

1. **Route Layer** - Logs route hits
2. **Controller Layer** - Validates input, logs requests
3. **Service Layer** - Business logic, logs operations
4. **Database Layer** - DB operations, logs results

---

## Real-World Example Workflow

### 1. Create Schedule for Vehicle
```bash
curl -X POST http://localhost:5000/api/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_id": 1,
    "maintenance_type": "Oil Change",
    "scheduled_date": "2026-06-15",
    "priority": "high",
    "assigned_to": "Premium Service Center",
    "cost_estimate": 5000
  }'
```

### 2. Get All Pending Schedules
```bash
curl http://localhost:5000/api/schedules?status=pending
```

### 3. Get Schedules for Specific Vehicle
```bash
curl http://localhost:5000/api/schedules/vehicle/1
```

### 4. Update Schedule Details
```bash
curl -X PUT http://localhost:5000/api/schedules/1 \
  -H "Content-Type: application/json" \
  -d '{"priority": "medium", "cost_estimate": 5500}'
```

### 5. Complete Schedule
```bash
curl -X POST http://localhost:5000/api/schedules/1/complete \
  -H "Content-Type: application/json" \
  -d '{"actual_cost": 5200}'
```

---

## Next Steps (Phase 5, Step C)

- Alert & Notification System
- Auto-schedule based on mileage
- Dashboard with upcoming schedules
- Reports and analytics

All following the same robust, well-logged pattern!
