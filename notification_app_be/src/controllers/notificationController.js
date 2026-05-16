const Logger = require('../../../logging_middleware/logger');
const NotificationService = require('../services/notificationService');
const ValidationUtils = require('../utils/validation');

const logger = new Logger();

class NotificationController {
  static async createNotification(req, res) {
    try {
      const { title, message, recipient } = req.body;

      await logger.Log(
        'backend',
        'info',
        'notification-controller',
        'Create notification request received',
        { recipient }
      );

      // Validate input
      if (!ValidationUtils.validateNotification(req.body)) {
        await logger.Log(
          'backend',
          'warn',
          'notification-controller',
          'Validation failed for notification',
          { title, recipient }
        );
        return res.status(400).json({
          success: false,
          error: 'Invalid notification data'
        });
      }

      // Create notification
      const notification = await NotificationService.createNotification({
        title,
        message,
        recipient
      });

      res.status(201).json({
        success: true,
        data: notification
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'notification-controller',
        'Error creating notification',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  static async getNotifications(req, res) {
    try {
      await logger.Log(
        'backend',
        'info',
        'notification-controller',
        'Get notifications request received',
        { query: req.query }
      );

      const notifications = await NotificationService.getNotifications(req.query);

      res.status(200).json({
        success: true,
        data: notifications
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'notification-controller',
        'Error fetching notifications',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = NotificationController;
