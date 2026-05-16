# AFFORDMED Frontend - Quick Setup

## 5-Minute Setup Guide

### Step 1: Navigate to Frontend Directory
```bash
cd notification_app_fe
```

### Step 2: Create Directory Structure
```bash
# Windows
mkdir src
mkdir src\pages
mkdir src\components
mkdir src\services
mkdir public

# Linux/macOS
mkdir -p src/{pages,components,services}
mkdir -p public
```

### Step 3: Create All React Files
Follow the file structure in `FRONTEND_SETUP.md`:

**Essential Files to Create:**
```
src/main.jsx                  - Entry point
src/App.jsx                   - Main component
src/index.css                 - Global styles
src/components/Layout.jsx     - Main layout
src/components/Loading.jsx    - Loading component
src/pages/Dashboard.jsx       - Dashboard page
src/pages/Vehicles.jsx        - Vehicles page
src/pages/AddVehicle.jsx      - Add vehicle page
src/pages/Notifications.jsx   - Notifications page
src/services/api.js           - API client
```

Copy code from `FRONTEND_SETUP.md` into each file.

### Step 4: Install Dependencies
```bash
npm install
```

This installs:
- react
- react-dom
- react-router-dom
- @mui/material
- @emotion/react & @emotion/styled
- axios
- vite & @vitejs/plugin-react

### Step 5: Start Development Server
```bash
npm run dev
```

### Step 6: Open in Browser
```
http://localhost:3000
```

---

## Verify Setup

✓ Dashboard loads with statistics
✓ Vehicles page shows list (or empty message)
✓ Add Vehicle page has form
✓ Notifications page displays
✓ Navigation works between pages
✓ Material UI styling is applied

---

## If Errors Occur

### Module Not Found
```bash
npm install
```

### Port 3000 Already in Use
Edit `vite.config.js` and change port:
```javascript
server: {
  port: 3001,
}
```

### API Connection Failed
1. Check backend is running: `npm run dev` in notification_app_be
2. Verify .env has correct API_URL
3. Check backend is on port 5000

### Component Not Rendering
1. Check file paths are correct
2. Verify imports in main.jsx
3. Check console for errors

---

## File Creation Quick Reference

Use code blocks from `FRONTEND_SETUP.md`:

1. Open `FRONTEND_SETUP.md`
2. Find the file section (e.g., "### 1. src/main.jsx")
3. Copy the code
4. Create the file with that code
5. Repeat for all files

Files to create (in order):
```
1.  src/main.jsx
2.  src/App.jsx
3.  src/index.css
4.  src/components/Layout.jsx
5.  src/components/Loading.jsx
6.  src/services/api.js
7.  src/pages/Dashboard.jsx
8.  src/pages/Vehicles.jsx
9.  src/pages/AddVehicle.jsx
10. src/pages/Notifications.jsx
```

---

## Project Files Already Created

✓ package.json - Dependencies configured
✓ vite.config.js - Vite configuration
✓ index.html - HTML entry point
✓ .env - Environment variables
✓ .gitignore - Git ignore patterns
✓ FRONTEND_SETUP.md - Complete file guide
✓ README.md - Full documentation
✓ QUICK_SETUP.md - This file

---

## Next: Create React Files

All the React component code is in `FRONTEND_SETUP.md`.

Copy each code block into the corresponding file:
1. main.jsx
2. App.jsx
3. Layout.jsx
4. Dashboard.jsx
5. Vehicles.jsx
6. AddVehicle.jsx
7. Notifications.jsx
8. Loading.jsx
9. api.js
10. index.css

---

## Commands Summary

```bash
# Install
npm install

# Development
npm run dev

# Production Build
npm run build

# Preview Build
npm run preview
```

---

## Connect to Backend

### Ensure Backend is Running
```bash
# In notification_app_be directory
npm run dev
```

### Frontend will connect to:
```
http://localhost:5000/api
```

As configured in:
- `.env` file: `REACT_APP_API_URL=http://localhost:5000`
- `src/services/api.js`: axios client

---

## Once Setup Complete

✅ Dashboard - Shows vehicle and schedule stats
✅ Vehicles - Lists all vehicles
✅ Add Vehicle - Create new vehicles
✅ Notifications - View system notifications

All integrated with the backend API!

---

**Status**: Ready for file creation
**Backend**: http://localhost:5000
**Frontend**: http://localhost:3000

Start creating files and run `npm run dev` to see it in action! 🚀
