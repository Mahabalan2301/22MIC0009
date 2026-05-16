# PHASE 5: Vehicle Maintenance Scheduler - Step A: Vehicle CRUD

## Summary

Complete Vehicle CRUD system built with comprehensive logging at every layer.

## Files Created/Updated

### New Database Layer
- `src/db/vehicleDB.js` - All database operations for vehicles
  - createVehicle()
  - getAllVehicles()
  - getVehicleById()
  - updateVehicle()
  - deleteVehicle()
  - initializeTable()

### New Service Layer
- `src/services/vehicleService.js` - Business logic layer
  - Calls database layer
  - Logs all operations
  - Handles errors gracefully

### New Controller Layer
- `src/controllers/vehicleController.js` - Request handlers
  - createVehicle()
  - getAllVehicles()
  - getVehicleById()
  - updateVehicle()
  - deleteVehicle()
  - Validates input with logging
  - Returns formatted responses

### Updated Routes
- `src/routes/vehicles.js` - Complete CRUD endpoints
  - POST /api/vehicles - Create
  - GET /api/vehicles - Read all
  - GET /api/vehicles/:id - Read single
  - PUT /api/vehicles/:id - Update
  - DELETE /api/vehicles/:id - Delete

### Documentation
- `VEHICLE_CRUD.md` - Complete API documentation with examples

## Logging Pattern

**Every operation logs across all layers:**

1. Route Layer: `[INFO] [route] {METHOD} {PATH}`
2. Controller Layer: `[INFO] [controller] {action} request received`
3. Service Layer: `[INFO] [service] {action}`
4. Database Layer: `[INFO] [db] {action}`

Plus validation warnings and error logs at each layer.

## Database Schema

```
vehicles table:
- id (SERIAL PRIMARY KEY)
- vehicle_name (VARCHAR)
- vehicle_type (VARCHAR)
- license_plate (VARCHAR UNIQUE)
- registration_date (DATE)
- mileage (INTEGER)
- fuel_type (VARCHAR)
- engine_capacity (VARCHAR)
- status (VARCHAR - default: active)
- owner_name (VARCHAR)
- contact_number (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## API Usage Example

### Create Vehicle
```bash
curl -X POST http://localhost:5000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_name": "Tesla Model 3",
    "vehicle_type": "Sedan",
    "license_plate": "MH-01-AB-1234",
    "owner_name": "John Doe"
  }'
```

### Get All Vehicles
```bash
curl http://localhost:5000/api/vehicles
```

### Get Vehicle by ID
```bash
curl http://localhost:5000/api/vehicles/1
```

### Update Vehicle
```bash
curl -X PUT http://localhost:5000/api/vehicles/1 \
  -H "Content-Type: application/json" \
  -d '{"mileage": 6000}'
```

### Delete Vehicle
```bash
curl -X DELETE http://localhost:5000/api/vehicles/1
```

## Error Handling

All errors logged with:
- Error message
- Stack trace location
- Request context (ID, parameters)
- Error code and HTTP status

Validation failures logged as WARN level with details.

## Ready for Next Step

Step B will add:
- Maintenance Records CRUD
- Schedule Management
- Alert System

Same pattern = consistent, maintainable, well-logged system!

## How to Test

1. Ensure PostgreSQL is running
2. Update .env with DB credentials
3. Start server: `npm run dev`
4. Make requests to /api/vehicles endpoints
5. Check logs for comprehensive operation tracking

All CRUD operations are production-ready and fully instrumented with logging!
