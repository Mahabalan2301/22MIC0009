const Logger = require('../../../logging_middleware/logger');
const ReminderService = require('../services/reminderService');

const logger = new Logger();

class ReminderController {
  /**
   * Create reminder for schedule
   * POST /api/reminders
   */
  static async createReminder(req, res) {
    try {
      const {
        schedule_id,
        vehicle_id,
        reminder_type,
        reminder_date,
        recipient_email,
        recipient_phone,
        message
      } = req.body;

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Create reminder request received',
        { schedule_id, reminder_type }
      );

      // Validate required fields
      if (!schedule_id || !vehicle_id || !reminder_date) {
        await logger.Log(
          'backend',
          'warn',
          'reminder-controller',
          'Missing required fields for reminder creation',
          { schedule_id, vehicle_id, reminder_date }
        );

        return res.status(400).json({
          success: false,
          error: 'Missing required fields: schedule_id, vehicle_id, reminder_date'
        });
      }

      const reminder = await ReminderService.createReminder({
        schedule_id,
        vehicle_id,
        reminder_type: reminder_type || 'email',
        reminder_date,
        recipient_email,
        recipient_phone,
        message
      });

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Reminder created successfully',
        { reminderId: reminder.id, schedule_id }
      );

      res.status(201).json({
        success: true,
        message: 'Reminder created successfully',
        data: reminder
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-controller',
        'Error creating reminder',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get pending reminders
   * GET /api/reminders/pending
   */
  static async getPendingReminders(req, res) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Get pending reminders request received',
        {}
      );

      const reminders = await ReminderService.getPendingReminders();

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Pending reminders retrieved',
        { count: reminders.length }
      );

      res.status(200).json({
        success: true,
        message: 'Pending reminders retrieved',
        data: reminders,
        count: reminders.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-controller',
        'Error fetching pending reminders',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get upcoming reminders
   * GET /api/reminders/upcoming?daysAhead=7
   */
  static async getUpcomingReminders(req, res) {
    try {
      const { daysAhead } = req.query;

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Get upcoming reminders request received',
        { daysAhead }
      );

      const reminders = await ReminderService.getUpcomingReminders(
        parseInt(daysAhead) || 7
      );

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Upcoming reminders retrieved',
        { count: reminders.length }
      );

      res.status(200).json({
        success: true,
        message: 'Upcoming reminders retrieved',
        data: reminders,
        count: reminders.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-controller',
        'Error fetching upcoming reminders',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get reminders for a schedule
   * GET /api/reminders/schedule/:scheduleId
   */
  static async getRemindersByScheduleId(req, res) {
    try {
      const { scheduleId } = req.params;

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Get schedule reminders request received',
        { scheduleId }
      );

      if (!scheduleId || isNaN(scheduleId)) {
        await logger.Log(
          'backend',
          'warn',
          'reminder-controller',
          'Invalid schedule ID',
          { scheduleId }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid schedule ID'
        });
      }

      const reminders = await ReminderService.getRemindersByScheduleId(scheduleId);

      await logger.Log(
        'backend',
        'info',
        'reminder-controller',
        'Schedule reminders retrieved',
        { scheduleId, count: reminders.length }
      );

      res.status(200).json({
        success: true,
        message: 'Schedule reminders retrieved',
        data: reminders,
        count: reminders.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-controller',
        'Error fetching schedule reminders',
        { error: error.message, scheduleId: req.params.scheduleId }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = ReminderController;
