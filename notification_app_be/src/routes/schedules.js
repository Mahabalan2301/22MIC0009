const express = require('express');
const Logger = require('../../../logging_middleware/logger');
const ScheduleController = require('../controllers/scheduleController');

const router = express.Router();
const logger = new Logger();

// POST /api/schedules - Create schedule
router.post('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'POST /api/schedules called',
    { vehicle_id: req.body.vehicle_id, maintenance_type: req.body.maintenance_type }
  );
  ScheduleController.createSchedule(req, res);
});

// GET /api/schedules - Get all schedules
router.get('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/schedules called',
    { query: req.query }
  );
  ScheduleController.getAllSchedules(req, res);
});

// GET /api/schedules/vehicle/:vehicleId - Get schedules for a vehicle
router.get('/vehicle/:vehicleId', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/schedules/vehicle/:vehicleId called',
    { vehicleId: req.params.vehicleId }
  );
  ScheduleController.getSchedulesByVehicleId(req, res);
});

// GET /api/schedules/:id - Get schedule by ID
router.get('/:id', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/schedules/:id called',
    { scheduleId: req.params.id }
  );
  ScheduleController.getScheduleById(req, res);
});

// PUT /api/schedules/:id - Update schedule
router.put('/:id', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'PUT /api/schedules/:id called',
    { scheduleId: req.params.id, fields: Object.keys(req.body) }
  );
  ScheduleController.updateSchedule(req, res);
});

// POST /api/schedules/:id/complete - Complete schedule
router.post('/:id/complete', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'POST /api/schedules/:id/complete called',
    { scheduleId: req.params.id }
  );
  ScheduleController.completeSchedule(req, res);
});

module.exports = router;
