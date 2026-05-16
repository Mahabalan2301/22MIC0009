/**
 * API Integration Examples
 * Shows how to use the logging-enabled API client in components
 */

// ============================================
// EXAMPLE 1: Basic API Usage with Logging
// ============================================

// In src/pages/Vehicles.jsx:
import api from '../services/api'
import { Logger } from '../services/logger'

function Vehicles() {
  const [vehicles, setVehicles] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      // Manual logging for specific actions
      await Logger.info('vehicles', 'Fetching vehicles from API')

      // API call (automatically logged by interceptor)
      const response = await api.get('/api/vehicles')

      setVehicles(response.data || [])

      // Log success
      await Logger.info('vehicles', 'Vehicles fetched successfully', {
        count: response.data?.length || 0,
      })
    } catch (error) {
      await Logger.error('vehicles', 'Failed to fetch vehicles', {
        message: error.message,
        status: error.response?.status,
      })
      setError('Failed to load vehicles')
    } finally {
      setLoading(false)
    }
  }

  // ... rest of component
}

// ============================================
// EXAMPLE 2: Form Submission with Logging
// ============================================

// In src/pages/AddVehicle.jsx:
async function handleSubmit(formData) {
  try {
    // Log form submission
    await Logger.info('addVehicle', 'Submitting vehicle form', {
      fields: Object.keys(formData),
    })

    // API call
    const response = await api.post('/api/vehicles', formData)

    // Log success
    await Logger.info('addVehicle', 'Vehicle created successfully', {
      vehicleId: response.data?.id,
      vehicleName: response.data?.vehicle_name,
    })

    // Show success and redirect
    setSuccess(true)
    setTimeout(() => navigate('/vehicles'), 1500)
  } catch (error) {
    // Error is logged by interceptor, but you can add custom logging
    await Logger.error('addVehicle', 'Failed to create vehicle', {
      message: error.message,
      validation: error.response?.data?.errors,
    })
    setError(error.response?.data?.message || 'Failed to add vehicle')
  }
}

// ============================================
// EXAMPLE 3: Complex Data Operations
// ============================================

// In a service file:
import { Logger } from '../services/logger'
import api from './api'

export async function getVehicleSchedules(vehicleId) {
  try {
    await Logger.debug('scheduleService', 'Fetching schedules', { vehicleId })

    const response = await api.get(`/api/schedules/vehicle/${vehicleId}`)

    await Logger.info('scheduleService', 'Schedules loaded', {
      vehicleId,
      scheduleCount: response.data?.length || 0,
    })

    return response.data
  } catch (error) {
    await Logger.error('scheduleService', 'Failed to load schedules', {
      vehicleId,
      message: error.message,
    })
    throw error
  }
}

// ============================================
// EXAMPLE 4: List Operations with Filters
// ============================================

async function searchSchedules(filters) {
  try {
    await Logger.info('search', 'Searching schedules', {
      filters: Object.keys(filters),
      filterCount: Object.keys(filters).length,
    })

    const response = await api.get('/api/schedules/search', { params: filters })

    await Logger.info('search', 'Search completed', {
      results: response.data?.data?.length || 0,
      total: response.data?.pagination?.total,
    })

    return response.data
  } catch (error) {
    await Logger.error('search', 'Search failed', {
      message: error.message,
      filters,
    })
    throw error
  }
}

// ============================================
// EXAMPLE 5: Status Update Operations
// ============================================

async function updateScheduleStatus(scheduleId, newStatus) {
  try {
    await Logger.info('schedule', 'Updating schedule status', {
      scheduleId,
      newStatus,
    })

    const response = await api.put(`/api/schedules/${scheduleId}/status`, {
      status: newStatus,
    })

    await Logger.info('schedule', 'Schedule status updated', {
      scheduleId,
      newStatus,
      previousStatus: response.data?.previous_status,
    })

    return response.data
  } catch (error) {
    await Logger.error('schedule', 'Failed to update status', {
      scheduleId,
      newStatus,
      message: error.message,
    })
    throw error
  }
}

// ============================================
// EXAMPLE 6: Deletion with Confirmation Logging
// ============================================

async function deleteVehicle(vehicleId, vehicleName) {
  try {
    await Logger.warn('vehicle', 'Deleting vehicle', {
      vehicleId,
      vehicleName,
    })

    await api.delete(`/api/vehicles/${vehicleId}`)

    await Logger.info('vehicle', 'Vehicle deleted successfully', {
      vehicleId,
      vehicleName,
    })

    return true
  } catch (error) {
    await Logger.error('vehicle', 'Failed to delete vehicle', {
      vehicleId,
      message: error.message,
    })
    throw error
  }
}

// ============================================
// EXAMPLE 7: Batch Operations with Progress
// ============================================

async function createMultipleReminders(remindersList) {
  const results = {
    success: [],
    failed: [],
  }

  try {
    await Logger.info('reminders', 'Creating batch reminders', {
      count: remindersList.length,
    })

    for (const reminder of remindersList) {
      try {
        const response = await api.post('/api/reminders', reminder)
        results.success.push(response.data)

        await Logger.debug('reminders', 'Reminder created', {
          reminderId: response.data?.id,
          scheduleId: reminder.schedule_id,
        })
      } catch (error) {
        results.failed.push({
          reminder,
          error: error.message,
        })

        await Logger.warn('reminders', 'Failed to create reminder', {
          scheduleId: reminder.schedule_id,
          message: error.message,
        })
      }
    }

    await Logger.info('reminders', 'Batch reminder creation complete', {
      total: remindersList.length,
      success: results.success.length,
      failed: results.failed.length,
    })

    return results
  } catch (error) {
    await Logger.error('reminders', 'Batch operation failed', {
      message: error.message,
      processed: results.success.length,
    })
    throw error
  }
}

// ============================================
// EXAMPLE 8: Conditional Logging Based on Level
// ============================================

async function performAction(actionType, payload) {
  const isDevelopment = process.env.NODE_ENV === 'development'

  try {
    // Log different details based on environment
    if (isDevelopment) {
      await Logger.debug('action', `${actionType} started`, {
        payload: JSON.stringify(payload),
        timestamp: new Date().toISOString(),
      })
    } else {
      await Logger.info('action', `${actionType} started`, {
        actionType,
      })
    }

    const response = await api.post('/api/action', { actionType, payload })

    await Logger.info('action', `${actionType} completed`, {
      actionType,
      resultId: response.data?.id,
    })

    return response.data
  } catch (error) {
    await Logger.error('action', `${actionType} failed`, {
      actionType,
      message: error.message,
    })
    throw error
  }
}

// ============================================
// Usage in React Components
// ============================================

/*
import { getVehicleSchedules } from '../services/vehicleService'

export function VehicleDetail({ vehicleId }) {
  const [schedules, setSchedules] = React.useState([])
  const [error, setError] = React.useState(null)

  React.useEffect(() => {
    loadSchedules()
  }, [vehicleId])

  const loadSchedules = async () => {
    try {
      const data = await getVehicleSchedules(vehicleId)
      setSchedules(data)
    } catch (error) {
      setError(error.message)
    }
  }

  // Component JSX...
}
*/

// ============================================
// Environment Variables Required
// ============================================

/*
In .env file:

REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=30000
REACT_APP_LOG_API_URL=http://localhost:3000/logs
REACT_APP_ACCESS_TOKEN=your_jwt_token_here
*/
