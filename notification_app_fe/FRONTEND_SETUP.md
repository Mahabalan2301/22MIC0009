# AFFORDMED Frontend Setup - React with Vite

## Quick Setup (5 minutes)

### Step 1: Create Project Structure
```bash
mkdir src
mkdir src\pages
mkdir src\components  
mkdir src\services
mkdir public
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Source Files
Follow the file creation guide below to add all React components.

### Step 4: Run Development Server
```bash
npm run dev
```

Server starts on `http://localhost:3000`

---

## Project Structure

```
notification_app_fe/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Layout.jsx
│   │   └── Loading.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Vehicles.jsx
│   │   ├── AddVehicle.jsx
│   │   └── Notifications.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
├── index.html
└── .env
```

---

## Files to Create

### 1. src/main.jsx (Entry Point)
```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>,
)
```

### 2. src/App.jsx (Main Component)
```javascript
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Vehicles from './pages/Vehicles'
import AddVehicle from './pages/AddVehicle'
import Notifications from './pages/Notifications'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/add-vehicle" element={<AddVehicle />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </Layout>
    </ThemeProvider>
  )
}

export default App
```

### 3. src/components/Layout.jsx
```javascript
import React from 'react'
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import DashboardIcon from '@mui/icons-material/Dashboard'
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar'
import AddCircleIcon from '@mui/icons-material/AddCircle'
import NotificationsIcon from '@mui/icons-material/Notifications'

const DRAWER_WIDTH = 240

function Layout({ children }) {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Vehicles', icon: <DirectionsCarIcon />, path: '/vehicles' },
    { text: 'Add Vehicle', icon: <AddCircleIcon />, path: '/add-vehicle' },
    { text: 'Notifications', icon: <NotificationsIcon />, path: '/notifications' },
  ]

  const drawer = (
    <Box sx={{ width: DRAWER_WIDTH }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" noWrap>
          AFFORDMED
        </Typography>
      </Box>
      <List>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => navigate(item.path)}
            sx={{
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: 1201 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Vehicle Maintenance Scheduler
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              mt: 8,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          ml: { sm: `${DRAWER_WIDTH}px` },
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export default Layout
```

### 4. src/pages/Dashboard.jsx
```javascript
import React, { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Container,
} from '@mui/material'
import api from '../services/api'
import Loading from '../components/Loading'

function Dashboard() {
  const [stats, setStats] = useState({
    vehicles: 0,
    schedules: 0,
    pending: 0,
    overdue: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const vehiclesRes = await api.get('/api/vehicles')
      const schedulesRes = await api.get('/api/schedules')

      setStats({
        vehicles: vehiclesRes.data.data?.length || 0,
        schedules: schedulesRes.data.data?.length || 0,
        pending: schedulesRes.data.data?.filter(s => s.status === 'pending')?.length || 0,
        overdue: schedulesRes.data.data?.filter(s => s.status === 'overdue')?.length || 0,
      })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />

  const statCards = [
    { title: 'Total Vehicles', value: stats.vehicles, color: '#1976d2' },
    { title: 'Total Schedules', value: stats.schedules, color: '#388e3c' },
    { title: 'Pending Maintenance', value: stats.pending, color: '#f57c00' },
    { title: 'Overdue', value: stats.overdue, color: '#c62828' },
  ]

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 4 }}>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ backgroundColor: card.color, color: 'white' }}>
              <CardContent>
                <Typography color="inherit" gutterBottom>
                  {card.title}
                </Typography>
                <Typography variant="h3">{card.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6">System Status</Typography>
            <Typography color="textSecondary">
              All systems operational
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}

export default Dashboard
```

### 5. src/pages/Vehicles.jsx
```javascript
import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar'
import api from '../services/api'
import Loading from '../components/Loading'

function Vehicles() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/api/vehicles')
      setVehicles(res.data.data || [])
    } catch (error) {
      console.error('Failed to fetch vehicles:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4">Vehicles</Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/add-vehicle')}
        >
          Add Vehicle
        </Button>
      </Box>

      {vehicles.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <DirectionsCarIcon sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
            <Typography>No vehicles found. Add one to get started!</Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {vehicles.map((vehicle) => (
            <Grid item xs={12} sm={6} md={4} key={vehicle.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{vehicle.vehicle_name}</Typography>
                  <Typography color="textSecondary">
                    {vehicle.vehicle_type}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    <strong>License Plate:</strong> {vehicle.license_plate}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Owner:</strong> {vehicle.owner_name}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mileage:</strong> {vehicle.mileage} km
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}

export default Vehicles
```

### 6. src/pages/AddVehicle.jsx
```javascript
import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  TextField,
  Typography,
  Alert,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function AddVehicle() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    vehicle_name: '',
    vehicle_type: '',
    license_plate: '',
    registration_date: '',
    mileage: '',
    fuel_type: '',
    owner_name: '',
    contact_number: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await api.post('/api/vehicles', formData)
      setSuccess(true)
      setTimeout(() => navigate('/vehicles'), 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vehicle')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm">
      <Typography variant="h4" sx={{ mb: 4 }}>
        Add New Vehicle
      </Typography>

      <Card>
        <CardContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>Vehicle added successfully!</Alert>}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Vehicle Name"
              name="vehicle_name"
              value={formData.vehicle_name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Vehicle Type"
              name="vehicle_type"
              value={formData.vehicle_type}
              onChange={handleChange}
              fullWidth
              placeholder="e.g., SUV, Sedan, Truck"
            />
            <TextField
              label="License Plate"
              name="license_plate"
              value={formData.license_plate}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Registration Date"
              name="registration_date"
              type="date"
              value={formData.registration_date}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Mileage (km)"
              name="mileage"
              type="number"
              value={formData.mileage}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Fuel Type"
              name="fuel_type"
              value={formData.fuel_type}
              onChange={handleChange}
              fullWidth
              placeholder="e.g., Petrol, Diesel, Electric"
            />
            <TextField
              label="Owner Name"
              name="owner_name"
              value={formData.owner_name}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Contact Number"
              name="contact_number"
              value={formData.contact_number}
              onChange={handleChange}
              fullWidth
            />

            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Button
                variant="contained"
                type="submit"
                disabled={loading}
                fullWidth
              >
                {loading ? 'Adding...' : 'Add Vehicle'}
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/vehicles')}
                fullWidth
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  )
}

export default AddVehicle
```

### 7. src/pages/Notifications.jsx
```javascript
import React, { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Container,
  Typography,
  Chip,
  Grid,
} from '@mui/material'
import BellIcon from '@mui/icons-material/Notifications'
import api from '../services/api'
import Loading from '../components/Loading'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications')
      setNotifications(res.data.data || [])
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 4 }}>
        Notifications
      </Typography>

      {notifications.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <BellIcon sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
            <Typography>No notifications at this time</Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {notifications.map((notif) => (
            <Grid item xs={12} key={notif.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h6">{notif.title}</Typography>
                      <Typography color="textSecondary">
                        {notif.message}
                      </Typography>
                    </Box>
                    <Chip
                      label={notif.status}
                      color={notif.status === 'unread' ? 'primary' : 'default'}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}

export default Notifications
```

### 8. src/components/Loading.jsx
```javascript
import React from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'

function Loading() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
      }}
    >
      <CircularProgress />
      <Typography sx={{ mt: 2 }}>Loading...</Typography>
    </Box>
  )
}

export default Loading
```

### 9a. src/services/logger.js (Frontend Logging)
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

### 9b. src/services/api.js (Enhanced with Logging)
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

### 10. src/index.css
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace;
}

html, body, #root {
  height: 100%;
}
```

### 11. .env
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=30000
```

---

## Commands

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

---

## Features

✓ Dashboard with statistics
✓ Vehicle listing
✓ Add vehicle form
✓ Notifications page
✓ Responsive Material UI design
✓ API integration with axios
✓ Navigation between pages
✓ Loading states
✓ Error handling

---

## Next Steps

1. Create all directories and files following the structure above
2. Run: `npm install`
3. Run: `npm run dev`
4. Open browser to: `http://localhost:3000`
5. Backend server should be running on: `http://localhost:5000`

The frontend is simple and clean, perfect for managing vehicle maintenance schedules!
