const Logger = require('../../../logging_middleware/logger');
const pool = require('./connection');
const ScheduleDB = require('./scheduleDB');

const logger = new Logger();

class ReminderDB {
  /**
   * Create reminders table if not exists
   */
  static async initializeTable() {
    try {
      const query = `
        CREATE TABLE IF NOT EXISTS schedule_reminders (
          id SERIAL PRIMARY KEY,
          schedule_id INTEGER NOT NULL,
          vehicle_id INTEGER NOT NULL,
          reminder_type VARCHAR(50) DEFAULT 'email',
          reminder_date DATE NOT NULL,
          sent_date TIMESTAMP,
          sent BOOLEAN DEFAULT FALSE,
          recipient_email VARCHAR(255),
          recipient_phone VARCHAR(20),
          message TEXT,
          status VARCHAR(50) DEFAULT 'pending',
          retry_count INTEGER DEFAULT 0,
          max_retries INTEGER DEFAULT 3,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (schedule_id) REFERENCES maintenance_schedules(id) ON DELETE CASCADE,
          FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
        );
      `;

      await pool.query(query);
      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Schedule reminders table initialized',
        { timestamp: new Date().toISOString() }
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to initialize reminders table',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Create a reminder for a schedule
   */
  static async createReminder(reminderData) {
    try {
      const {
        schedule_id,
        vehicle_id,
        reminder_type,
        reminder_date,
        recipient_email,
        recipient_phone,
        message
      } = reminderData;

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Creating reminder for schedule',
        { schedule_id, vehicle_id, reminder_date }
      );

      const query = `
        INSERT INTO schedule_reminders (
          schedule_id, vehicle_id, reminder_type, reminder_date,
          recipient_email, recipient_phone, message
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *;
      `;

      const values = [
        schedule_id,
        vehicle_id,
        reminder_type || 'email',
        reminder_date,
        recipient_email,
        recipient_phone,
        message
      ];

      const result = await pool.query(query, values);

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Reminder created successfully',
        { reminderId: result.rows[0].id, schedule_id }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to create reminder',
        { error: error.message, schedule_id: reminderData.schedule_id }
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
        'reminder-db',
        'Fetching pending reminders',
        {}
      );

      const query = `
        SELECT * FROM schedule_reminders 
        WHERE status = 'pending' 
        AND reminder_date <= CURRENT_DATE
        AND retry_count < max_retries
        ORDER BY reminder_date ASC
      `;

      const result = await pool.query(query);

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Pending reminders fetched',
        { count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to fetch pending reminders',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get upcoming reminders (within X days)
   */
  static async getUpcomingReminders(daysAhead = 7) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Fetching upcoming reminders',
        { daysAhead }
      );

      const query = `
        SELECT sr.*, ms.scheduled_date, ms.maintenance_type, v.vehicle_name
        FROM schedule_reminders sr
        JOIN maintenance_schedules ms ON sr.schedule_id = ms.id
        JOIN vehicles v ON sr.vehicle_id = v.id
        WHERE sr.status = 'pending'
        AND sr.reminder_date >= CURRENT_DATE
        AND sr.reminder_date <= CURRENT_DATE + INTERVAL '${daysAhead} days'
        ORDER BY sr.reminder_date ASC
      `;

      const result = await pool.query(query);

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Upcoming reminders fetched',
        { count: result.rows.length, daysAhead }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to fetch upcoming reminders',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Mark reminder as sent
   */
  static async markReminderAsSent(reminderId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Marking reminder as sent',
        { reminderId }
      );

      const query = `
        UPDATE schedule_reminders 
        SET sent = TRUE, sent_date = CURRENT_TIMESTAMP, status = 'sent', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *;
      `;

      const result = await pool.query(query, [reminderId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'reminder-db',
          'Reminder not found for marking as sent',
          { reminderId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Reminder marked as sent',
        { reminderId }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to mark reminder as sent',
        { error: error.message, reminderId }
      );
      throw error;
    }
  }

  /**
   * Increment retry count for reminder
   */
  static async incrementRetryCount(reminderId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Incrementing reminder retry count',
        { reminderId }
      );

      const query = `
        UPDATE schedule_reminders 
        SET retry_count = retry_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *;
      `;

      const result = await pool.query(query, [reminderId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'reminder-db',
          'Reminder not found for retry increment',
          { reminderId }
        );
        return null;
      }

      const retry = result.rows[0];

      // Mark as failed if max retries exceeded
      if (retry.retry_count >= retry.max_retries) {
        const failQuery = `
          UPDATE schedule_reminders 
          SET status = 'failed', updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
        `;
        await pool.query(failQuery, [reminderId]);

        await logger.Log(
          'backend',
          'warn',
          'reminder-db',
          'Reminder max retries exceeded, marked as failed',
          { reminderId, retries: retry.retry_count }
        );
      }

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to increment retry count',
        { error: error.message, reminderId }
      );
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
        'reminder-db',
        'Fetching reminders for schedule',
        { scheduleId }
      );

      const query = `
        SELECT * FROM schedule_reminders 
        WHERE schedule_id = $1
        ORDER BY reminder_date ASC
      `;

      const result = await pool.query(query, [scheduleId]);

      await logger.Log(
        'backend',
        'info',
        'reminder-db',
        'Schedule reminders fetched',
        { scheduleId, count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'reminder-db',
        'Failed to fetch schedule reminders',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }
}

module.exports = ReminderDB;
