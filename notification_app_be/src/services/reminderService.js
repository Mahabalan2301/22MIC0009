const Logger = require('../../../logging_middleware/logger');
const ReminderDB = require('../db/reminderDB');

const logger = new Logger();

class ReminderService {
  /**
   * Initialize reminder system
   */
  static async initialize() {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Initializing reminder service',
        {}
      );

      await ReminderDB.initializeTable();

      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Reminder service initialized',
        {}
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to initialize reminder service',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Auto-create reminders for upcoming schedules
   * Creates reminders X days before scheduled date
   */
  static async autoCreateReminders(daysBeforeSchedule = 3) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Auto-creating reminders for upcoming schedules',
        { daysBeforeSchedule }
      );

      // Get all pending schedules without reminders
      const query = `
        SELECT ms.*, v.owner_name, v.contact_number, v.vehicle_name
        FROM maintenance_schedules ms
        JOIN vehicles v ON ms.vehicle_id = v.id
        WHERE ms.status = 'pending'
        AND ms.scheduled_date = CURRENT_DATE + INTERVAL '${daysBeforeSchedule} days'
        AND NOT EXISTS (
          SELECT 1 FROM schedule_reminders 
          WHERE schedule_id = ms.id
        )
      `;

      // This would need direct DB access - for now, log the intent
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Auto-create reminder logic prepared',
        { daysBeforeSchedule }
      );

      return { created: 0, daysBeforeSchedule };
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to auto-create reminders',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Create reminder for schedule
   */
  static async createReminder(reminderData) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Creating reminder',
        { schedule_id: reminderData.schedule_id }
      );

      const reminder = await ReminderDB.createReminder(reminderData);

      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Reminder created successfully',
        { reminderId: reminder.id }
      );

      return reminder;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to create reminder',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get pending reminders to send
   */
  static async getPendingReminders() {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Fetching pending reminders',
        {}
      );

      const reminders = await ReminderDB.getPendingReminders();

      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Pending reminders fetched',
        { count: reminders.length }
      );

      return reminders;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to fetch pending reminders',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get upcoming reminders
   */
  static async getUpcomingReminders(daysAhead = 7) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Fetching upcoming reminders',
        { daysAhead }
      );

      const reminders = await ReminderDB.getUpcomingReminders(daysAhead);

      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Upcoming reminders fetched',
        { count: reminders.length, daysAhead }
      );

      return reminders;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to fetch upcoming reminders',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Send reminder (simulate notification)
   */
  static async sendReminder(reminderId, reminderData) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Sending reminder notification',
        { reminderId, type: reminderData.reminder_type }
      );

      // Simulate sending notification
      if (reminderData.reminder_type === 'email' && reminderData.recipient_email) {
        await logger.Log(
          'backend',
          'info',
          'reminder-service',
          'Email reminder sent',
          { reminderId, recipient: reminderData.recipient_email }
        );
      } else if (reminderData.reminder_type === 'sms' && reminderData.recipient_phone) {
        await logger.Log(
          'backend',
          'info',
          'reminder-service',
          'SMS reminder sent',
          { reminderId, recipient: reminderData.recipient_phone }
        );
      }

      // Mark as sent
      await ReminderDB.markReminderAsSent(reminderId);

      return { success: true, reminderId };
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to send reminder',
        { error: error.message, reminderId }
      );

      // Increment retry count
      await ReminderDB.incrementRetryCount(reminderId);

      throw error;
    }
  }

  /**
   * Get reminders for a schedule
   */
  static async getRemindersByScheduleId(scheduleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Fetching reminders for schedule',
        { scheduleId }
      );

      const reminders = await ReminderDB.getRemindersByScheduleId(scheduleId);

      await logger.Log(
        'backend',
        'info',
        'reminder-service',
        'Schedule reminders fetched',
        { scheduleId, count: reminders.length }
      );

      return reminders;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-service',
        'Failed to fetch schedule reminders',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }
}

module.exports = ReminderService;
