const express = require('express');
const Logger = require('../../../logging_middleware/logger');
const NotificationController = require('../controllers/notificationController');

const router = express.Router();
const logger = new Logger();

// POST /api/notifications
router.post('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'POST /api/notifications called',
    { body: { title: req.body.title, recipient: req.body.recipient } }
  );
  NotificationController.createNotification(req, res);
});

// GET /api/notifications
router.get('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/notifications called',
    { query: req.query }
  );
  NotificationController.getNotifications(req, res);
});

module.exports = router;
