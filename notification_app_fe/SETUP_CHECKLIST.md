# Frontend Setup Checklist ✓

## Phase 1: Directory Structure
- [ ] Create `src/` directory
- [ ] Create `src/services/` directory
- [ ] Create `src/pages/` directory
- [ ] Create `src/components/` directory
- [ ] Create `public/` directory (for assets)

## Phase 2: Core Service Files
- [ ] Create `src/services/logger.js` (logging service)
- [ ] Create `src/services/api.js` (axios client)
- [ ] Verify both files have correct imports

## Phase 3: Configuration
- [ ] Check `.env` file exists
- [ ] Verify `.env` has all required variables:
  - [ ] `REACT_APP_API_URL=http://localhost:5000`
  - [ ] `REACT_APP_API_TIMEOUT=30000`
  - [ ] `REACT_APP_LOG_API_URL=http://localhost:3000/logs`
  - [ ] `REACT_APP_ACCESS_TOKEN=<jwt-token>`
  - [ ] `REACT_APP_ENV=development`
- [ ] Check `.gitignore` exists
- [ ] Check `vite.config.js` exists
- [ ] Check `package.json` exists
- [ ] Check `index.html` exists

## Phase 4: React Components (from FRONTEND_SETUP.md)
- [ ] Create `src/main.jsx` (entry point)
- [ ] Create `src/App.jsx` (main app)
- [ ] Create `src/components/Layout.jsx` (navigation)
- [ ] Create `src/components/Loading.jsx` (loading component)
- [ ] Create `src/pages/Dashboard.jsx` (dashboard page)
- [ ] Create `src/pages/Vehicles.jsx` (vehicles list)
- [ ] Create `src/pages/AddVehicle.jsx` (add vehicle form)
- [ ] Create `src/pages/Notifications.jsx` (notifications)
- [ ] Create `src/index.css` (styles)

## Phase 5: Dependencies
- [ ] Run `npm install` 
- [ ] Verify all packages installed:
  - [ ] `react@^18`
  - [ ] `axios`
  - [ ] `@mui/material`
  - [ ] `vite`
  - [ ] Others from `package.json`

## Phase 6: Backend Verification
- [ ] PostgreSQL running
- [ ] Backend server running on `http://localhost:5000`
- [ ] Backend endpoints available:
  - [ ] `GET /api/health` (should return 200)
  - [ ] `GET /api/vehicles` (should return [])
- [ ] Logging middleware running on `http://localhost:3000`

## Phase 7: Frontend Startup
- [ ] Run `npm run dev`
- [ ] Dev server starts on `http://localhost:3000`
- [ ] No compilation errors
- [ ] Page loads in browser

## Phase 8: Feature Testing

### Navigation
- [ ] Dashboard page loads
- [ ] Vehicles page loads
- [ ] Add Vehicle page loads
- [ ] Notifications page loads
- [ ] Navigation menu works

### API Integration
- [ ] Dashboard statistics load
- [ ] Vehicles list displays
- [ ] Can click to view vehicle
- [ ] Add vehicle form submits
- [ ] Updates work
- [ ] Delete works
- [ ] Error messages display

### Logging
- [ ] Browser console shows log entries
- [ ] Logs appear in logging service
- [ ] Request logs include method + URL
- [ ] Response logs include status
- [ ] Error logs include details
- [ ] Manual logs appear

## Phase 9: Error Scenarios
- [ ] Test with backend down (error message shown)
- [ ] Test with invalid token (redirects to login)
- [ ] Test network timeout (error logged)
- [ ] Test 404 error (handled gracefully)
- [ ] Test validation error (displayed)

## Phase 10: Production Readiness
- [ ] No console errors
- [ ] No console warnings (unrelated)
- [ ] No hardcoded API URLs (using .env)
- [ ] No hardcoded tokens (using .env)
- [ ] Error handling complete
- [ ] Loading states working
- [ ] Responsive design (works on mobile)

---

## Quick Setup (Copy-Paste)

### 1. Create Directories
```bash
cd notification_app_fe
mkdir -p src/services src/pages src/components public
```

### 2. Create Service Files
Copy code from sections below and save:

**src/services/logger.js:**
[See LOGGING_FRONTEND_COMPLETE.md Section: "src/services/logger.js"]

**src/services/api.js:**
[See LOGGING_FRONTEND_COMPLETE.md Section: "src/services/api.js"]

### 3. Create React Components
Copy from FRONTEND_SETUP.md:
- Section 1 → src/main.jsx
- Section 2 → src/App.jsx
- Section 3 → src/components/Layout.jsx
- Section 4 → src/pages/Dashboard.jsx
- Section 5 → src/pages/Vehicles.jsx
- Section 6 → src/pages/AddVehicle.jsx
- Section 7 → src/pages/Notifications.jsx
- Section 8 → src/components/Loading.jsx
- Section 10 → src/index.css

### 4. Install & Run
```bash
npm install
npm run dev
```

### 5. Open Browser
```
http://localhost:3000
```

---

## File Verification

### Required Files (Must Exist)

**Configuration:**
- [ ] `.env`
- [ ] `.gitignore`
- [ ] `vite.config.js`
- [ ] `package.json`
- [ ] `index.html`

**Services:**
- [ ] `src/services/api.js`
- [ ] `src/services/logger.js`

**Components:**
- [ ] `src/main.jsx`
- [ ] `src/App.jsx`
- [ ] `src/components/Layout.jsx`
- [ ] `src/components/Loading.jsx`
- [ ] `src/pages/Dashboard.jsx`
- [ ] `src/pages/Vehicles.jsx`
- [ ] `src/pages/AddVehicle.jsx`
- [ ] `src/pages/Notifications.jsx`
- [ ] `src/index.css`

### Documentation (Already Created)
- [ ] `LOGGING_FRONTEND_COMPLETE.md` (main guide)
- [ ] `CREATE_SERVICES.md` (step-by-step)
- [ ] `FRONTEND_SETUP.md` (component code)
- [ ] `API_INTEGRATION_EXAMPLES.md` (examples)
- [ ] `LOGGING_INTEGRATION.md` (logging guide)

---

## Testing Commands

### 1. Check Installation
```bash
npm list
# Should show all packages installed
```

### 2. Syntax Check
```bash
npm run build -- --mode lib
# Should complete without errors
```

### 3. Start Dev Server
```bash
npm run dev
# Should show:
# VITE v5.0.0  ready in 234 ms
# ➜ Local:   http://localhost:3000
```

### 4. Test API Connection
```javascript
// In browser console:
import api from './services/api'
api.get('/api/vehicles').then(r => console.log(r.data))
```

### 5. Test Logging
```javascript
// In browser console:
import { Logger } from './services/logger'
Logger.info('test', 'Testing logger')
// Should appear in browser console
```

---

## Common Issues & Solutions

### Issue: Module not found
```
Error: Cannot find module './services/api'
```
**Solution:** Create the file with correct path:
```bash
src/services/api.js
```

### Issue: Vite server won't start
```
Error: EADDRINUSE: address already in use :::3000
```
**Solution:** Kill existing process:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### Issue: API calls failing
```
Error: Cannot POST /api/vehicles 404
```
**Solution:** Check backend:
1. Is backend running on port 5000?
2. Check: `curl http://localhost:5000/api/health`
3. Update `.env` with correct API_URL

### Issue: Token errors
```
Error: Unauthorized 401
```
**Solution:** Update token in `.env`:
```bash
# Get from logging_middleware/.env
cat ../logging_middleware/.env | grep REACT_APP_ACCESS_TOKEN

# Paste into notification_app_fe/.env
```

### Issue: Styles not loading
```
Components appear unstyled
```
**Solution:** Ensure MUI installed:
```bash
npm install @mui/material @emotion/react @emotion/styled
npm install
```

---

## Success Indicators

### ✅ When Everything Works

1. **Dev Server Running**
   ```
   VITE v5.0.0  ready in X ms
   ➜  Local:   http://localhost:3000/
   ```

2. **Page Loads**
   - [ ] No 404 errors
   - [ ] No console errors
   - [ ] Dashboard displays

3. **API Calls Work**
   - [ ] Vehicles load
   - [ ] Forms submit
   - [ ] Updates work
   - [ ] Deletes work

4. **Logging Works**
   - [ ] Logs appear in browser console
   - [ ] Logs sent to logging service
   - [ ] Error logs captured

5. **No Errors**
   - [ ] F12 → Console is clean
   - [ ] F12 → Network tab shows 200s
   - [ ] No red error badges

---

## Next Steps After Setup

1. **Run Frontend**
   ```bash
   npm run dev
   ```

2. **Run Backend** (in separate terminal)
   ```bash
   cd ../notification_app_be
   npm run dev
   ```

3. **Run Logging Service** (in separate terminal)
   ```bash
   cd ../logging_middleware
   npm start
   ```

4. **Test Application**
   - Open http://localhost:3000
   - Navigate through pages
   - Make API calls
   - Watch logs

5. **Deploy (Later)**
   ```bash
   npm run build
   # Creates dist/ folder
   # Deploy to hosting service
   ```

---

## Support Files

| File | Purpose |
|------|---------|
| LOGGING_FRONTEND_COMPLETE.md | Complete guide (read this first) |
| CREATE_SERVICES.md | Step-by-step service creation |
| FRONTEND_SETUP.md | Component code (copy from here) |
| API_INTEGRATION_EXAMPLES.md | 8 code examples |
| LOGGING_INTEGRATION.md | Logging guide |
| API_LOGGING_COMPLETE.md | Old guide (see LOGGING_FRONTEND_COMPLETE.md instead) |

---

## Quick Reference

### Logging Levels
```javascript
Logger.debug(package, message)    // Development
Logger.info(package, message)     // Info
Logger.warn(package, message)     // Warning
Logger.error(package, message)    // Error
```

### API Methods
```javascript
api.get(url)                    // GET
api.post(url, data)             // POST
api.put(url, data)              // PUT
api.patch(url, data)            // PATCH
api.delete(url)                 // DELETE
```

### Environment Variables
```bash
REACT_APP_API_URL               # Backend URL
REACT_APP_LOG_API_URL           # Logging service URL
REACT_APP_ACCESS_TOKEN          # JWT token
REACT_APP_API_TIMEOUT           # Request timeout
REACT_APP_ENV                   # Environment (dev/prod)
```

---

## Estimated Time

| Task | Time |
|------|------|
| Create directories | 2 min |
| Create service files | 5 min |
| Create React components | 15 min |
| Install dependencies | 5 min |
| Test setup | 5 min |
| **TOTAL** | **~30 min** |

---

**Ready to build? Start with Phase 1! 🚀**
