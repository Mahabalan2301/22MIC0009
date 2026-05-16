# Vehicle CRUD API Documentation

## Step A: Vehicle CRUD Operations

Complete Vehicle Create, Read, Update, Delete functionality with comprehensive logging at every step.

## API Endpoints

### 1. Create Vehicle
```
POST /api/vehicles
Content-Type: application/json

{
  "vehicle_name": "Tesla Model 3",
  "vehicle_type": "Electric Sedan",
  "license_plate": "MH-01-AB-1234",
  "registration_date": "2023-01-15",
  "mileage": 5000,
  "fuel_type": "Electric",
  "engine_capacity": "75 kWh",
  "owner_name": "John Doe",
  "contact_number": "+91-9876543210"
}
```

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Vehicle created successfully",
  "data": {
    "id": 1,
    "vehicle_name": "Tesla Model 3",
    "vehicle_type": "Electric Sedan",
    "license_plate": "MH-01-AB-1234",
    "registration_date": "2023-01-15",
    "mileage": 5000,
    "fuel_type": "Electric",
    "engine_capacity": "75 kWh",
    "status": "active",
    "owner_name": "John Doe",
    "contact_number": "+91-9876543210",
    "created_at": "2026-05-16T10:30:00Z",
    "updated_at": "2026-05-16T10:30:00Z"
  }
}
```

**Logs Generated:**
- `[INFO] [route] POST /api/vehicles called`
- `[INFO] [vehicle-controller] Create vehicle request received`
- `[INFO] [vehicle-db] Creating new vehicle`
- `[INFO] [vehicle-db] Vehicle created successfully`
- `[INFO] [vehicle-service] Vehicle created successfully`
- `[INFO] [vehicle-controller] Vehicle created successfully`

---

### 2. Get All Vehicles
```
GET /api/vehicles?vehicle_type=Sedan&status=active
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Vehicles retrieved successfully",
  "count": 2,
  "data": [
    {
      "id": 1,
      "vehicle_name": "Tesla Model 3",
      "vehicle_type": "Sedan",
      "license_plate": "MH-01-AB-1234",
      ...
    },
    {
      "id": 2,
      "vehicle_name": "Tesla Model S",
      "vehicle_type": "Sedan",
      "license_plate": "MH-01-AB-5678",
      ...
    }
  ]
}
```

**Logs Generated:**
- `[INFO] [route] GET /api/vehicles called`
- `[INFO] [vehicle-controller] Get all vehicles request received`
- `[INFO] [vehicle-db] Fetching all vehicles`
- `[INFO] [vehicle-db] Vehicles fetched successfully`
- `[INFO] [vehicle-service] Vehicles fetched`
- `[INFO] [vehicle-controller] Vehicles retrieved successfully`

---

### 3. Get Vehicle by ID
```
GET /api/vehicles/1
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Vehicle retrieved successfully",
  "data": {
    "id": 1,
    "vehicle_name": "Tesla Model 3",
    "vehicle_type": "Sedan",
    "license_plate": "MH-01-AB-1234",
    ...
  }
}
```

**Error (404 - Not Found):**
```json
{
  "success": false,
  "error": "Vehicle not found"
}
```

**Logs Generated (Success):**
- `[INFO] [route] GET /api/vehicles/:id called`
- `[INFO] [vehicle-controller] Get vehicle by ID request received`
- `[INFO] [vehicle-db] Fetching vehicle by ID`
- `[INFO] [vehicle-db] Vehicle fetched successfully`
- `[INFO] [vehicle-service] Vehicle fetched`

**Logs Generated (Not Found):**
- `[WARN] [vehicle-controller] Vehicle not found`

---

### 4. Update Vehicle
```
PUT /api/vehicles/1
Content-Type: application/json

{
  "mileage": 6000,
  "owner_name": "Jane Doe",
  "contact_number": "+91-9876543211"
}
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Vehicle updated successfully",
  "data": {
    "id": 1,
    "vehicle_name": "Tesla Model 3",
    "mileage": 6000,
    "owner_name": "Jane Doe",
    "contact_number": "+91-9876543211",
    "updated_at": "2026-05-16T11:45:00Z",
    ...
  }
}
```

**Logs Generated:**
- `[INFO] [route] PUT /api/vehicles/:id called`
- `[INFO] [vehicle-controller] Update vehicle request received`
- `[INFO] [vehicle-db] Updating vehicle`
- `[INFO] [vehicle-db] Vehicle updated successfully`
- `[INFO] [vehicle-service] Vehicle updated successfully`
- `[INFO] [vehicle-controller] Vehicle updated successfully`

---

### 5. Delete Vehicle
```
DELETE /api/vehicles/1
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Vehicle deleted successfully",
  "data": {
    "id": 1,
    "vehicle_name": "Tesla Model 3",
    "status": "deleted",
    ...
  }
}
```

**Logs Generated:**
- `[INFO] [route] DELETE /api/vehicles/:id called`
- `[INFO] [vehicle-controller] Delete vehicle request received`
- `[INFO] [vehicle-db] Deleting vehicle`
- `[INFO] [vehicle-db] Vehicle deleted successfully`
- `[INFO] [vehicle-service] Vehicle deleted successfully`
- `[INFO] [vehicle-controller] Vehicle deleted successfully`

---

## Error Handling & Logging

### Invalid Vehicle ID
```
GET /api/vehicles/abc
```

**Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Invalid vehicle ID"
}
```

**Logs Generated:**
- `[WARN] [vehicle-controller] Invalid vehicle ID provided`

---

### Missing Required Fields
```
POST /api/vehicles
{
  "vehicle_type": "Sedan"
  // Missing: vehicle_name, license_plate
}
```

**Response (400 - Bad Request):**
```json
{
  "success": false,
  "error": "Missing required fields: vehicle_name, vehicle_type, license_plate"
}
```

**Logs Generated:**
- `[WARN] [vehicle-controller] Missing required fields for vehicle creation`

---

### Database Error
Any database operation failure logs:

**Logs Generated:**
- `[ERROR] [vehicle-db] Failed to {operation}`
- `[ERROR] [vehicle-service] Failed to {operation}`
- `[ERROR] [vehicle-controller] Error {operation} vehicle`

---

## Database Schema

### vehicles table
```sql
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  vehicle_name VARCHAR(255) NOT NULL,
  vehicle_type VARCHAR(100) NOT NULL,
  license_plate VARCHAR(20) UNIQUE NOT NULL,
  registration_date DATE,
  mileage INTEGER DEFAULT 0,
  fuel_type VARCHAR(50),
  engine_capacity VARCHAR(50),
  status VARCHAR(50) DEFAULT 'active',
  owner_name VARCHAR(255),
  contact_number VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Implementation Details

### Layers:

1. **Route Layer** (`src/routes/vehicles.js`)
   - Logs route hits with request info
   - Delegates to controller

2. **Controller Layer** (`src/controllers/vehicleController.js`)
   - Logs request reception
   - Validates input with logging
   - Logs success/error
   - Returns formatted responses

3. **Service Layer** (`src/services/vehicleService.js`)
   - Logs business logic execution
   - Logs operation results
   - Delegates to database layer

4. **Database Layer** (`src/db/vehicleDB.js`)
   - Logs database operations
   - Logs query results
   - Handles actual CRUD operations

### Logging Pattern:

Every operation logs at 3+ levels:
- Route hit: `[INFO] [route] {METHOD} {PATH}`
- Request reception: `[INFO] [{layer}] {action} request received`
- Success/Failure: `[INFO/ERROR] [{layer}] {action} successfully/failed`

---

## Next Steps (Phase 2):

- Maintenance Records CRUD
- Schedule Management
- Alert System
- Dashboard Features

All following the same incremental, well-logged pattern!
