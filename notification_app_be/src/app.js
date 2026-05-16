require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Logger = require('../../../logging_middleware/logger');
const ScheduleService = require('./services/scheduleService');
const { initializeDatabase, getHealthStatus } = require('./db/initialize');

const app = express();
const logger = new Logger();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database and schedules on startup
Promise.all([
  initializeDatabase(),
  ScheduleService.initialize()
]).catch(err => {
  console.error('Failed to initialize:', err);
});

// Request logging middleware
app.use(async (req, res, next) => {
  try {
    await logger.Log(
      'backend',
      'info',
      'middleware',
      `${req.method} ${req.path}`,
      { ip: req.ip, userAgent: req.get('user-agent') }
    );
  } catch (error) {
    console.error('Middleware logging error:', error);
  }
  next();
});

// Routes
app.get('/health', async (req, res) => {
  const healthStatus = await getHealthStatus();
  const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
  
  res.status(statusCode).json({
    status: healthStatus.status,
    message: 'Notification Backend',
    database: healthStatus.database,
    timestamp: new Date().toISOString()
  });
});

// Import routes
const notificationRoutes = require('./routes/notifications');
const vehicleRoutes = require('./routes/vehicles');
const scheduleRoutes = require('./routes/schedules');

app.use('/api/notifications', notificationRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/schedules', scheduleRoutes);

// Error handling middleware
app.use(async (err, req, res, next) => {
  await logger.Log(
    'backend',
    'error',
    'error-handler',
    `${err.message}`,
    { stack: err.stack, path: req.path }
  );
  
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

module.exports = app;
