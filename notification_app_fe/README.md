# AFFORDMED Frontend - React with Vite

## Overview

Simple and clean React frontend for the AFFORDMED Vehicle Maintenance Scheduler system.

## Technology Stack

- **React 18** - UI library
- **Vite** - Build tool & dev server
- **Material UI** - UI components
- **Axios** - HTTP client
- **React Router** - Navigation
- **Emotion** - CSS-in-JS

## Quick Start

### Prerequisites
- Node.js 16+ installed
- Backend server running on `http://localhost:5000`

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run Development Server
```bash
npm run dev
```

Server starts on `http://localhost:3000`

### Step 3: Open in Browser
```
http://localhost:3000
```

---

## Project Structure

```
notification_app_fe/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Main layout with navbar & sidebar
│   │   ├── Loading.jsx         # Loading spinner
│   │   └── Navbar.jsx          # Top navigation bar
│   ├── pages/
│   │   ├── Dashboard.jsx       # Dashboard with statistics
│   │   ├── Vehicles.jsx        # Vehicle listing
│   │   ├── AddVehicle.jsx      # Add vehicle form
│   │   └── Notifications.jsx   # Notifications page
│   ├── services/
│   │   └── api.js              # Axios API client
│   ├── App.jsx                 # Main app component
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── public/                      # Static assets
├── package.json
├── vite.config.js
├── index.html
├── .env                        # Environment variables
└── .gitignore
```

---

## Pages

### Dashboard
- Overview with statistics
- Shows: Total vehicles, schedules, pending, overdue
- Calls: `/api/vehicles`, `/api/schedules`

### Vehicles
- List all vehicles
- View vehicle details (name, type, license plate, mileage)
- Navigate to add vehicle
- Calls: `GET /api/vehicles`

### Add Vehicle
- Form to create new vehicle
- Fields: name, type, license plate, registration date, mileage, fuel type, owner, contact
- Validation on required fields
- Calls: `POST /api/vehicles`

### Notifications
- Display system notifications
- Show notification status
- Calls: `GET /api/notifications`

---

## API Integration

### API Service (src/services/api.js)

Axios client with:
- Base URL configuration
- Request/response interceptors
- Bearer token support
- Error handling
- Auto-logout on 401

### Endpoints Used

**Vehicles**
```javascript
GET  /api/vehicles              // List all
POST /api/vehicles              // Create new
GET  /api/vehicles/:id          // Get one
PUT  /api/vehicles/:id          // Update
DELETE /api/vehicles/:id        // Delete
```

**Schedules**
```javascript
GET /api/schedules              // List all
POST /api/schedules             // Create new
GET /api/schedules/:id          // Get one
```

**Notifications**
```javascript
GET /api/notifications          // List all
```

---

## Components

### Layout.jsx
Main layout with:
- Top app bar
- Sidebar navigation
- Responsive design
- Menu items linking to pages

### Loading.jsx
Loading spinner component with text

### App.jsx
Main router configuration with:
- Theme provider
- Route definitions
- CSS baseline

---

## Styling

Using Material UI (MUI) with:
- Theme customization
- Responsive grid
- Built-in components
- Emotion CSS-in-JS

### Custom Theme
```javascript
{
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  }
}
```

---

## Environment Variables

### .env File
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_TIMEOUT=30000
REACT_APP_ENV=development
```

### Usage
```javascript
const API_URL = process.env.REACT_APP_API_URL
```

---

## Running

### Development
```bash
npm run dev
```
Starts on `http://localhost:3000` with hot reload

### Build
```bash
npm run build
```
Creates optimized build in `dist/` folder

### Preview Build
```bash
npm run preview
```
Serves production build locally

---

## Key Features

✅ **Dashboard** - Statistics overview  
✅ **Vehicle Management** - List, add, view vehicles  
✅ **Navigation** - Clean sidebar navigation  
✅ **Responsive Design** - Works on all screen sizes  
✅ **API Integration** - Full backend connectivity  
✅ **Loading States** - Loading spinners on all pages  
✅ **Error Handling** - User-friendly error messages  
✅ **Material UI** - Professional styling  

---

## Development Tips

### Add New Page
1. Create file in `src/pages/MyPage.jsx`
2. Add route in `App.jsx`
3. Add menu item in `Layout.jsx`

### Add API Call
```javascript
import api from '../services/api'

// GET request
const response = await api.get('/api/endpoint')

// POST request
const response = await api.post('/api/endpoint', data)

// With error handling
try {
  const response = await api.get('/api/endpoint')
  setData(response.data)
} catch (error) {
  console.error('Error:', error)
}
```

### Styling Components
```javascript
import { Box, Typography, Button } from '@mui/material'

<Box sx={{
  display: 'flex',
  gap: 2,
  padding: 2,
}}>
  <Typography variant="h6">Title</Typography>
  <Button variant="contained">Action</Button>
</Box>
```

---

## Troubleshooting

### Port 3000 Already in Use
```bash
# Change port in vite.config.js
server: {
  port: 3001,  // or any available port
}
```

### API Connection Failed
- Check backend is running on `http://localhost:5000`
- Verify `.env` has correct `REACT_APP_API_URL`
- Check CORS is enabled in backend

### Module Not Found
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
```bash
# Clear vite cache
rm -rf dist
npm run build
```

---

## Deployment

### Build for Production
```bash
npm run build
```

### Environment for Production
Create `.env.production`:
```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_ENV=production
```

### Deploy (Example: Vercel)
```bash
npm install -g vercel
vercel
```

Or deploy the `dist/` folder to any static host.

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

## Performance

- Lazy loading of routes (can be added)
- Code splitting via Vite
- Optimized bundle size
- Fast HMR in development

---

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Start dev server: `npm run dev`
3. ✅ Open `http://localhost:3000`
4. ✅ Test backend integration
5. ✅ Build custom features as needed

---

## Support

See `FRONTEND_SETUP.md` for:
- File creation guide
- Component code
- Additional features

---

## Version

- **React**: 18.2.0
- **Vite**: 5.0.0
- **MUI**: 5.14.0
- **Status**: Ready for Development

---

**Everything is set up and ready to go!** 🚀

Connect it to the backend and start building features.
