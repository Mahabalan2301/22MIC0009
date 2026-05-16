# Create Frontend Service Files - Step by Step

## Quick Start (Copy-Paste)

### Step 1: Create Directories
```bash
cd notification_app_fe
mkdir -p src/services src/pages src/components src/assets
```

### Step 2: Create src/services/logger.js
**File:** `src/services/logger.js`

```javascript
/**
 * Frontend Logging Service
 * Integrates with backend logging middleware
 */

import axios from 'axios'

const LOG_API_URL = process.env.REACT_APP_LOG_API_URL || 'http://localhost:3000/logs'
const ACCESS_TOKEN = process.env.REACT_APP_ACCESS_TOKEN || ''

export async function frontendLog(level, packageName, message, metadata = {}) {
  try {
    if (!ACCESS_TOKEN) {
      console.log(`[${level.toUpperCase()}] [${packageName}] ${message}`, metadata)
      return
    }

    const logEntry = {
      stack: 'frontend',
      level,
      packageName,
      message,
      timestamp: new Date().toISOString(),
      metadata: {
        ...metadata,
        userAgent: navigator.userAgent,
        url: window.location.href,
      },
    }

    await axios.post(LOG_API_URL, logEntry, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      timeout: 5000,
    })
  } catch (error) {
    console.error('Logging error:', error.message)
  }
}

export const Logger = {
  debug: (packageName, message, metadata) => 
    frontendLog('debug', packageName, message, metadata),
  
  info: (packageName, message, metadata) => 
    frontendLog('info', packageName, message, metadata),
  
  warn: (packageName, message, metadata) => 
    frontendLog('warn', packageName, message, metadata),
  
  error: (packageName, message, metadata) => 
    frontendLog('error', packageName, message, metadata),
}

export default Logger
```

### Step 3: Create src/services/api.js
**File:** `src/services/api.js`

```javascript
/**
 * Axios API Client with Integrated Logging
 * Features: Request/response interceptors, logging, auth, error handling
 */

import axios from 'axios'
import { Logger } from './logger'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT || '30000', 10)

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request Interceptor - Log and add auth
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    await Logger.info('api', `${config.method.toUpperCase()} ${config.url}`, {
      method: config.method,
      url: config.url,
      params: config.params,
    })

    return config
  },
  async (error) => {
    await Logger.error('api', 'Request failed', {
      message: error.message,
    })
    return Promise.reject(error)
  }
)

// Response Interceptor - Log results and handle errors
api.interceptors.response.use(
  async (response) => {
    await Logger.debug('api', `${response.status} ${response.config.url}`, {
      method: response.config.method,
      status: response.status,
    })
    return response
  },
  async (error) => {
    const { response, message } = error

    if (response) {
      await Logger.error('api', `API Error ${response.status}`, {
        status: response.status,
        url: response.config?.url,
        message: response.data?.message || message,
      })

      if (response.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    } else {
      await Logger.error('api', 'Network error', {
        message,
      })
    }

    return Promise.reject(error)
  }
)

export default api
```

---

## Verification

### Check Files Created
```bash
# Windows
dir src\services\
# Should show:
# api.js
# logger.js

# Mac/Linux
ls -la src/services/
# Should show:
# api.js
# logger.js
```

### Test Import
Create a test file to verify the services work:
```bash
# In src/test-import.js
import api from './services/api'
import { Logger } from './services/logger'

console.log('✓ API imported')
console.log('✓ Logger imported')
```

Then run:
```bash
npm run dev
# Check browser console for success messages
```

---

## Usage in Components

### Example 1: Simple Data Fetch
```javascript
import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { Logger } from '../services/logger'

function MyComponent() {
  const [data, setData] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Logger.info('myComponent', 'Fetching data')
        const response = await api.get('/api/vehicles')
        setData(response.data)
      } catch (error) {
        await Logger.error('myComponent', 'Failed to fetch', {
          message: error.message
        })
      }
    }

    fetchData()
  }, [])

  return (
    <div>
      {data.map(item => <div key={item.id}>{item.name}</div>)}
    </div>
  )
}

export default MyComponent
```

### Example 2: Form Submission
```javascript
const handleSubmit = async (formData) => {
  try {
    await Logger.info('form', 'Submitting form')
    
    const response = await api.post('/api/vehicles', formData)
    
    await Logger.info('form', 'Form submitted successfully', {
      id: response.data.id
    })
    
    // Show success
    setSuccess(true)
  } catch (error) {
    await Logger.error('form', 'Submission failed', {
      message: error.message
    })
    setError(true)
  }
}
```

---

## What Gets Logged

### Automatic Logging (Interceptors)
- ✅ Every API request (method, URL, params)
- ✅ Every successful response (status code)
- ✅ Every error (status, message)
- ✅ Network failures (timeouts, connection errors)

### Manual Logging (Your Code)
- ✅ Page loads ("Loaded dashboard")
- ✅ User actions ("Added vehicle")
- ✅ Data processing ("Processing 15 records")
- ✅ Business logic ("Payment processed")

---

## Configuration

### .env File (Already Updated)
Your `.notification_app_fe/.env` should contain:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=30000
REACT_APP_LOG_API_URL=http://localhost:3000/logs
REACT_APP_ACCESS_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJtYWhhbGFrc2htaS5iMjAyMmFAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyNjU5NiwiaWF0IjoxNzc4OTI1Njk2LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNjVhYjgwNWMtN2UyMy00OWE5LTliMzMtNjNmODBlNWIwM2I2IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoibWFoYWxha3NobWkgYiIsInN1YiI6IjU3NTY5Y2YyLTU0ZjQtNGI0Yi1hYmU2LTRhZWE5OTkyZjFhOCJ9LCJlbWFpbCI6Im1haGFsYWtzaG1pLmIyMDIyYUB2aXRzdHVkZW50LmFjLmluIiwibmFtZSI6Im1haGFsYWtzaG1pIGIiLCJyb2xsTm8iOiIyMm1pYzAwMDkiLCJhY2Nlc3NDb2RlIjoiU2ZGdVdnIiwiY2xpZW50SUQiOiI1NzU2OWNmMi01NGY0LTRiNGItYWJlNi00YWVhOTk5MmYxYTgiLCJjbGllbnRTZWNyZXQiOiJSYWZ0ZkV6ZnFLeUptTXVGIn0.p_-3zTWPO67zs4VfFtclQj-uPlV8HfcYa59SHvLIzmU
REACT_APP_ENV=development
```

If token expires, you can replace it from your `.env` in `logging_middleware/`.

---

## Troubleshooting

### Problem: "Cannot find module './services/api'"
**Solution:** Make sure you created `src/services/api.js`
```bash
# Check file exists
ls src/services/api.js
```

### Problem: Logs not appearing
**Solution:** Check console for errors
```javascript
// In browser console (F12 → Console tab)
// Should see:
[INFO] [api] GET /api/vehicles
[DEBUG] [api] 200 /api/vehicles
```

### Problem: "REACT_APP_* not defined"
**Solution:** Make sure `.env` is in root of `notification_app_fe/`
```bash
# Check file exists
ls .env

# Restart dev server
npm run dev
```

### Problem: 401 Unauthorized
**Solution:** Token might be expired. Get new token from logging_middleware/.env
```bash
# Copy the token from:
cat ../logging_middleware/.env | grep "REACT_APP_ACCESS_TOKEN"

# Paste into notification_app_fe/.env
REACT_APP_ACCESS_TOKEN=<paste token here>

# Restart dev server
npm run dev
```

---

## Next Steps

### 1. Create the service files (above)
### 2. Create other React components (from FRONTEND_SETUP.md)
### 3. Run `npm install` (if not done)
### 4. Run `npm run dev`
### 5. Test API calls in browser

---

## Summary

| Step | Status | File |
|------|--------|------|
| Create directories | ✓ | `src/services/` |
| Create logger.js | ✓ | `src/services/logger.js` |
| Create api.js | ✓ | `src/services/api.js` |
| Update .env | ✓ | `.env` |
| Install deps | Next | `npm install` |
| Create components | Next | `src/pages/` |
| Start dev server | Next | `npm run dev` |

Everything is ready to go! 🚀
