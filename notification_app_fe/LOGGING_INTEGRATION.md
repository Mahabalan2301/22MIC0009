# Frontend API Integration with Logging

## Overview

The frontend is fully integrated with the backend API and comprehensive logging system.

**Key Features:**
- ✅ Axios HTTP client with interceptors
- ✅ Automatic request/response logging
- ✅ Error logging with context
- ✅ Bearer token authentication
- ✅ Request timeout configuration
- ✅ Centralized error handling

---

## Setup

### Environment Variables

Create/update `.env`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=30000
REACT_APP_LOG_API_URL=http://localhost:3000/logs
REACT_APP_ACCESS_TOKEN=your_jwt_token_here
```

### Files Created

1. **src/services/api.js** - Axios client with interceptors
2. **src/services/logger.js** - Frontend logging service
3. **API_INTEGRATION_EXAMPLES.md** - Complete usage examples

---

## Logging System

### Logger Functions

```javascript
import { Logger } from '../services/logger'

// Log different levels
await Logger.debug('component', 'Debug message', { data })
await Logger.info('component', 'Info message', { data })
await Logger.warn('component', 'Warning message', { data })
await Logger.error('component', 'Error message', { data })
```

### Log Structure

```javascript
{
  stack: 'frontend',
  level: 'info',
  packageName: 'component',
  message: 'User action completed',
  timestamp: '2026-05-16T16:57:28.533Z',
  metadata: {
    action: 'update',
    resourceId: 123,
    userAgent: '...',
    url: 'http://localhost:3000/vehicles'
  }
}
```

---

## API Client Usage

### Automatic Logging

All API calls are automatically logged:

```javascript
import api from '../services/api'

// Automatically logged:
// - Request: method, URL, params
// - Response: status, data size
// - Errors: status, message, details
const response = await api.get('/api/vehicles')
```

### Request Logging

**Example Output:**
```
[INFO] [api] GET /api/vehicles
  method: 'get'
  url: '/api/vehicles'
  params: {}
  data: 'none'
```

### Response Logging

**Success:**
```
[DEBUG] [api] 200 /api/vehicles
  method: 'get'
  status: 200
  dataSize: 2541
```

**Error:**
```
[ERROR] [api] API Error 404
  status: 404
  url: '/api/vehicles/invalid'
  method: 'get'
  message: 'Vehicle not found'
```

---

## Basic Usage

### Fetching Data

```javascript
async function loadVehicles() {
  try {
    await Logger.info('vehicles', 'Fetching vehicles from API')
    
    const response = await api.get('/api/vehicles')
    const vehicles = response.data
    
    await Logger.info('vehicles', 'Vehicles loaded', {
      count: vehicles?.length || 0
    })
    
    return vehicles
  } catch (error) {
    await Logger.error('vehicles', 'Failed to load vehicles', {
      message: error.message
    })
    throw error
  }
}
```

### Creating Data

```javascript
async function addVehicle(vehicleData) {
  try {
    await Logger.info('addVehicle', 'Creating new vehicle', {
      vehicleType: vehicleData.vehicle_type
    })
    
    const response = await api.post('/api/vehicles', vehicleData)
    
    await Logger.info('addVehicle', 'Vehicle created', {
      vehicleId: response.data?.id,
      licensePlate: response.data?.license_plate
    })
    
    return response.data
  } catch (error) {
    await Logger.error('addVehicle', 'Failed to create vehicle', {
      message: error.message,
      validation: error.response?.data?.errors
    })
    throw error
  }
}
```

### Updating Data

```javascript
async function updateVehicle(vehicleId, updates) {
  try {
    await Logger.info('vehicle', 'Updating vehicle', {
      vehicleId,
      fields: Object.keys(updates)
    })
    
    const response = await api.put(`/api/vehicles/${vehicleId}`, updates)
    
    await Logger.info('vehicle', 'Vehicle updated', {
      vehicleId,
      updatedFields: Object.keys(updates).length
    })
    
    return response.data
  } catch (error) {
    await Logger.error('vehicle', 'Failed to update vehicle', {
      vehicleId,
      message: error.message
    })
    throw error
  }
}
```

### Deleting Data

```javascript
async function deleteVehicle(vehicleId) {
  try {
    await Logger.warn('vehicle', 'Deleting vehicle', { vehicleId })
    
    await api.delete(`/api/vehicles/${vehicleId}`)
    
    await Logger.info('vehicle', 'Vehicle deleted', { vehicleId })
    
    return true
  } catch (error) {
    await Logger.error('vehicle', 'Failed to delete vehicle', {
      vehicleId,
      message: error.message
    })
    throw error
  }
}
```

---

## Advanced Usage

### Filtering & Searching

```javascript
async function searchSchedules(filters, sorting, pagination) {
  try {
    await Logger.info('search', 'Searching schedules', {
      filters: Object.keys(filters),
      sort: sorting
    })
    
    const response = await api.get('/api/schedules/search', {
      params: {
        ...filters,
        ...sorting,
        ...pagination
      }
    })
    
    await Logger.info('search', 'Search results', {
      total: response.data?.pagination?.total,
      returned: response.data?.data?.length
    })
    
    return response.data
  } catch (error) {
    await Logger.error('search', 'Search failed', {
      message: error.message
    })
    throw error
  }
}
```

### Batch Operations

```javascript
async function createReminders(reminderList) {
  const results = { success: 0, failed: 0 }
  
  try {
    await Logger.info('reminders', 'Starting batch create', {
      count: reminderList.length
    })
    
    for (const reminder of reminderList) {
      try {
        await api.post('/api/reminders', reminder)
        results.success++
      } catch (error) {
        results.failed++
        await Logger.warn('reminders', 'Single reminder failed', {
          error: error.message
        })
      }
    }
    
    await Logger.info('reminders', 'Batch complete', {
      ...results,
      total: reminderList.length
    })
    
    return results
  } catch (error) {
    await Logger.error('reminders', 'Batch operation failed', {
      message: error.message,
      processed: results.success
    })
    throw error
  }
}
```

---

## Error Handling

### Common Error Patterns

**Network Error:**
```javascript
try {
  const data = await api.get('/api/vehicles')
} catch (error) {
  // error.request exists, no response
  await Logger.error('api', 'Network error', {
    message: error.message,
    timeout: 30000
  })
}
```

**Server Error:**
```javascript
try {
  const data = await api.get('/api/invalid')
} catch (error) {
  // error.response exists with status 404
  if (error.response?.status === 404) {
    await Logger.error('api', 'Not found', {
      status: 404,
      url: error.response.config.url
    })
  }
}
```

**Validation Error:**
```javascript
try {
  await api.post('/api/vehicles', badData)
} catch (error) {
  // error.response?.data has validation errors
  const validationErrors = error.response?.data?.errors
  await Logger.error('form', 'Validation failed', {
    errors: Object.keys(validationErrors || {})
  })
}
```

### Automatic Error Handling

The API client automatically:
- ✅ Logs all errors with details
- ✅ Redirects to login on 401
- ✅ Handles network timeouts
- ✅ Formats error messages

---

## Integration with Components

### In Hooks

```javascript
function useFetchVehicles() {
  const [vehicles, setVehicles] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)

  React.useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      await Logger.info('hook', 'Fetching vehicles')
      const response = await api.get('/api/vehicles')
      setVehicles(response.data)
      await Logger.info('hook', 'Vehicles loaded', {
        count: response.data?.length
      })
    } catch (err) {
      await Logger.error('hook', 'Failed to fetch', {
        message: err.message
      })
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { vehicles, loading, error }
}
```

### In Event Handlers

```javascript
const handleSubmit = async (formData) => {
  try {
    await Logger.info('form', 'Submitting form', {
      fields: Object.keys(formData)
    })
    
    const result = await api.post('/api/vehicles', formData)
    
    await Logger.info('form', 'Form submitted', {
      resultId: result.data?.id
    })
    
    // Handle success
  } catch (error) {
    await Logger.error('form', 'Submit failed', {
      message: error.message
    })
    // Handle error
  }
}
```

---

## Logging Best Practices

### DO ✅

```javascript
// Log high-level actions
await Logger.info('vehicles', 'Loading vehicle list')

// Include useful context
await Logger.error('api', 'Request failed', {
  status: error.response?.status,
  message: error.message,
  url: error.config?.url
})

// Use appropriate levels
await Logger.warn('cache', 'Cache miss for expensive operation')
await Logger.error('payment', 'Payment processing failed')
```

### DON'T ❌

```javascript
// Don't log sensitive data
await Logger.info('form', 'User login', {
  password: formData.password  // ❌ NO!
})

// Don't over-log
await Logger.debug('click', 'User clicked button') // Every click?

// Don't forget error context
await Logger.error('api', 'Error')  // ❌ What error?
```

---

## Performance Considerations

### Logging is Async

```javascript
// Logging is non-blocking
const response = await api.get('/api/vehicles')
// Logging happens in background
await Logger.info('vehicles', 'Loaded')

// App continues immediately
```

### Timeout Protection

```javascript
// Logging has 5-second timeout
// Won't block API if logging service is slow
```

### Network

```javascript
// Logs are sent in background
// Doesn't affect API response time
```

---

## Troubleshooting

### Logs Not Appearing

1. Check `REACT_APP_ACCESS_TOKEN` is set in .env
2. Check logging service URL in `REACT_APP_LOG_API_URL`
3. Check browser console for errors
4. Check if logging service is running

### API Calls Slow

1. Check backend is running on port 5000
2. Check network tab in DevTools
3. Check `REACT_APP_API_TIMEOUT` value
4. Look for errors in browser console

### CORS Errors

1. Check vite.config.js proxy is configured
2. Check backend CORS settings
3. Check API_URL in .env is correct
4. Try direct call to backend

---

## Complete Example

See `API_INTEGRATION_EXAMPLES.md` for 8 complete examples:
1. Basic API usage
2. Form submission
3. Complex operations
4. List with filters
5. Status updates
6. Deletion
7. Batch operations
8. Conditional logging

---

## API Endpoints Reference

### Vehicles
```
GET    /api/vehicles
POST   /api/vehicles
GET    /api/vehicles/:id
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id
```

### Schedules
```
GET    /api/schedules
POST   /api/schedules
GET    /api/schedules/:id
PUT    /api/schedules/:id
POST   /api/schedules/:id/complete
GET    /api/schedules/vehicle/:vehicleId
GET    /api/schedules/search
```

### Reminders
```
GET    /api/reminders
POST   /api/reminders
GET    /api/reminders/pending
GET    /api/reminders/upcoming
```

### System
```
GET    /api/health
GET    /api/notifications
```

---

## Summary

✅ All API calls logged automatically  
✅ Request/response details captured  
✅ Errors logged with context  
✅ Authentication handled  
✅ Timeouts configured  
✅ Non-blocking logging  
✅ Ready for production  

**Start using it:** Import `api` and `Logger` in your components!
