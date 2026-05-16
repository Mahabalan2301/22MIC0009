const Logger = require('../../../logging_middleware/logger');
const pool = require('./connection');

const logger = new Logger();

class StatusUpdateDB {
  /**
   * Get schedule with status history
   */
  static async getScheduleWithHistory(scheduleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Fetching schedule with status history',
        { scheduleId }
      );

      const query = `
        SELECT 
          ms.*,
          v.vehicle_name,
          v.license_plate,
          (
            SELECT json_agg(json_build_object(
              'status', status,
              'changed_at', updated_at
            ) ORDER BY updated_at DESC)
            FROM (SELECT DISTINCT status, updated_at FROM maintenance_schedules 
                  WHERE id = ms.id) sub
          ) as status_history
        FROM maintenance_schedules ms
        JOIN vehicles v ON ms.vehicle_id = v.id
        WHERE ms.id = $1
      `;

      const result = await pool.query(query, [scheduleId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'status-db',
          'Schedule not found',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Schedule with history fetched',
        { scheduleId }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-db',
        'Failed to fetch schedule with history',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }

  /**
   * Update schedule status
   */
  static async updateScheduleStatus(scheduleId, newStatus, additionalData = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Updating schedule status',
        { scheduleId, newStatus }
      );

      let updateFields = 'status = $2, updated_at = CURRENT_TIMESTAMP';
      const values = [scheduleId, newStatus];
      let paramCount = 3;

      // Handle status-specific updates
      if (newStatus === 'in-progress' && !additionalData.started_at) {
        updateFields += `, started_at = CURRENT_TIMESTAMP`;
      }

      if (newStatus === 'completed') {
        updateFields += `, completion_date = CURRENT_TIMESTAMP`;
        if (additionalData.actual_cost) {
          updateFields += `, actual_cost = $${paramCount}`;
          values.push(additionalData.actual_cost);
          paramCount++;
        }
      }

      if (newStatus === 'overdue') {
        updateFields += `, is_overdue = TRUE`;
      }

      if (newStatus === 'cancelled' && additionalData.cancellation_reason) {
        updateFields += `, cancellation_reason = $${paramCount}`;
        values.push(additionalData.cancellation_reason);
        paramCount++;
      }

      const query = `
        UPDATE maintenance_schedules 
        SET ${updateFields}
        WHERE id = $1
        RETURNING *;
      `;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'status-db',
          'Schedule not found for status update',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Schedule status updated successfully',
        { scheduleId, newStatus }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-db',
        'Failed to update schedule status',
        { error: error.message, scheduleId, newStatus }
      );
      throw error;
    }
  }

  /**
   * Check and mark overdue schedules
   */
  static async checkAndMarkOverdue() {
    try {
      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Checking for overdue schedules',
        {}
      );

      const query = `
        UPDATE maintenance_schedules 
        SET status = 'overdue', is_overdue = TRUE, updated_at = CURRENT_TIMESTAMP
        WHERE status IN ('pending', 'in-progress')
        AND scheduled_date < CURRENT_DATE
        RETURNING id, vehicle_id, maintenance_type, scheduled_date
      `;

      const result = await pool.query(query);

      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Overdue schedules marked',
        { count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-db',
        'Failed to check overdue schedules',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get schedules by status
   */
  static async getSchedulesByStatus(status) {
    try {
      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Fetching schedules by status',
        { status }
      );

      const query = `
        SELECT ms.*, v.vehicle_name, v.license_plate
        FROM maintenance_schedules ms
        JOIN vehicles v ON ms.vehicle_id = v.id
        WHERE ms.status = $1
        ORDER BY ms.scheduled_date ASC
      `;

      const result = await pool.query(query, [status]);

      await logger.Log(
        'backend',
        'info',
        'status-db',
        'Schedules by status fetched',
        { status, count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-db',
        'Failed to fetch schedules by status',
        { error: error.message, status }
      );
      throw error;
    }
  }
}

module.exports = StatusUpdateDB;
