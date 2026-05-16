const express = require('express');
const Logger = require('../../../logging_middleware/logger');
const ReminderController = require('../controllers/reminderController');

const router = express.Router();
const logger = new Logger();

// POST /api/reminders - Create reminder
router.post('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'POST /api/reminders called',
    { schedule_id: req.body.schedule_id }
  );
  ReminderController.createReminder(req, res);
});

// GET /api/reminders/pending - Get pending reminders
router.get('/pending', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/reminders/pending called',
    {}
  );
  ReminderController.getPendingReminders(req, res);
});

// GET /api/reminders/upcoming - Get upcoming reminders
router.get('/upcoming', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/reminders/upcoming called',
    { daysAhead: req.query.daysAhead }
  );
  ReminderController.getUpcomingReminders(req, res);
});

// GET /api/reminders/schedule/:scheduleId - Get reminders for schedule
router.get('/schedule/:scheduleId', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/reminders/schedule/:scheduleId called',
    { scheduleId: req.params.scheduleId }
  );
  ReminderController.getRemindersByScheduleId(req, res);
});

module.exports = router;
