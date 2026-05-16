# Notification App Backend

Complete backend structure with comprehensive logging integration throughout the application.

## Project Structure

```
src/
├── app.js                    # Main Express application
├── auth/                     # Authentication logic
│   └── auth.js
├── config/                   # Configuration files
│   └── config.js
├── controllers/              # Request handlers
│   └── notificationController.js
├── middleware/               # Middleware functions
│   └── logging.js
├── routes/                   # Route definitions
│   ├── notifications.js
│   └── vehicles.js
├── services/                 # Business logic
│   └── notificationService.js
├── db/                       # Database connections
│   └── connection.js
└── utils/                    # Utility functions
    └── validation.js
```

## Logger Integration

The logger is integrated **EVERYWHERE** for comprehensive tracking:

### Routes (`src/routes/`)
- Logs when routes are hit: `Log("backend", "info", "route", "GET /vehicles called")`
- Includes query parameters and request data

### Controllers (`src/controllers/`)
- Logs request reception
- Logs validation failures: `Log("backend", "warn", "controller", "Validation failed")`
- Logs successful operations and errors

### Services (`src/services/`)
- Logs business logic execution
- Logs service method calls with metadata
- Logs success/failure of operations

### Database (`src/db/`)
- Logs connection establishment
- Logs connection failures: `Log("backend", "error", "db", "Connection failed")`
- Logs pool errors

### Utilities (`src/utils/`)
- Logs validation issues: `Log("backend", "warn", "validator", "Invalid input")`
- Logs all validation failures with context

### Middleware (`src/middleware/`)
- Logs incoming requests
- Logs request metadata (IP, user agent, timestamp)

### App.js (`src/app.js`)
- Global request logging middleware
- Global error handler with logging
- Error logging on all failures

## Usage Examples

### Making a Request
```bash
curl -X GET http://localhost:5000/api/vehicles
# Logs:
# [timestamp] [BACKEND] [INFO] [route] GET /api/vehicles called
```

### Creating a Notification
```bash
curl -X POST http://localhost:5000/api/notifications \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","message":"Hello","recipient":"user@example.com"}'
# Logs:
# [timestamp] [BACKEND] [INFO] [route] POST /api/notifications called
# [timestamp] [BACKEND] [INFO] [notification-controller] Create notification request received
# [timestamp] [BACKEND] [INFO] [notification-service] Creating new notification
# [timestamp] [BACKEND] [INFO] [notification-service] Notification created successfully
```

### Validation Failure
```bash
curl -X GET http://localhost:5000/api/vehicles/invalid@id
# Logs:
# [timestamp] [BACKEND] [WARN] [validator] Invalid vehicle ID
# [timestamp] [BACKEND] [WARN] [handler] Invalid vehicle ID provided
```

### Database Error
```
# Automatic logging when connection fails:
# [timestamp] [BACKEND] [ERROR] [db-connection] Database connection failed
```

## Log Format

All logs use the consistent format:
```
Log(stack, level, packageName, message, metadata)
```

**Parameters:**
- `stack`: "backend" (application layer)
- `level`: "info", "error", "warn", "debug"
- `packageName`: Module/package name (route, controller, service, etc.)
- `message`: Human-readable message
- `metadata`: Additional context (optional)

## Available Scripts

```bash
npm start        # Start production server
npm run dev      # Start with nodemon (auto-reload)
npm test         # Run tests
```

## Dependencies

- **express**: Web framework
- **cors**: Cross-Origin Resource Sharing
- **dotenv**: Environment variables
- **axios**: HTTP client
- **pg**: PostgreSQL client
- **nodemon**: (dev) Auto-reload on changes

## Environment Variables

```
PORT=5000
NODE_ENV=development
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=notification_db
LOG_API_URL=http://localhost:3000/logs
ACCESS_TOKEN=your_token_here
LOG_LEVEL=info
```

## Integration Points

Every major operation logs:
- ✓ Route hits
- ✓ Request validation
- ✓ Service operations
- ✓ Database operations
- ✓ Errors and warnings
- ✓ Authentication attempts
- ✓ Request/response flow

This comprehensive logging enables complete visibility into backend operations for debugging and monitoring.
