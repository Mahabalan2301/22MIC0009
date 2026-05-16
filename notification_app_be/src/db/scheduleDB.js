const Logger = require('../../../logging_middleware/logger');
const pool = require('./connection');

const logger = new Logger();

class ScheduleDB {
  /**
   * Create maintenance schedules table if not exists
   */
  static async initializeTable() {
    try {
      const query = `
        CREATE TABLE IF NOT EXISTS maintenance_schedules (
          id SERIAL PRIMARY KEY,
          vehicle_id INTEGER NOT NULL,
          maintenance_type VARCHAR(100) NOT NULL,
          scheduled_date DATE NOT NULL,
          completion_date DATE,
          priority VARCHAR(50) DEFAULT 'medium',
          status VARCHAR(50) DEFAULT 'pending',
          description TEXT,
          assigned_to VARCHAR(255),
          cost_estimate DECIMAL(10, 2),
          actual_cost DECIMAL(10, 2),
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
        );
      `;

      await pool.query(query);
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Maintenance schedules table initialized',
        { timestamp: new Date().toISOString() }
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to initialize schedules table',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Create a new maintenance schedule
   */
  static async createSchedule(scheduleData) {
    try {
      const {
        vehicle_id,
        maintenance_type,
        scheduled_date,
        priority,
        description,
        assigned_to,
        cost_estimate,
        notes
      } = scheduleData;

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Creating maintenance schedule',
        { vehicle_id, maintenance_type, scheduled_date }
      );

      const query = `
        INSERT INTO maintenance_schedules (
          vehicle_id, maintenance_type, scheduled_date, priority,
          description, assigned_to, cost_estimate, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
      `;

      const values = [
        vehicle_id,
        maintenance_type,
        scheduled_date,
        priority || 'medium',
        description,
        assigned_to,
        cost_estimate,
        notes
      ];

      const result = await pool.query(query, values);

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Maintenance schedule created successfully',
        { scheduleId: result.rows[0].id, vehicle_id }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to create schedule',
        { error: error.message, vehicle_id: scheduleData.vehicle_id }
      );
      throw error;
    }
  }

  /**
   * Get all schedules with optional filters
   */
  static async getAllSchedules(filters = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Fetching all schedules',
        { filters }
      );

      let query = 'SELECT * FROM maintenance_schedules WHERE status = $1';
      const values = [filters.status || 'pending'];

      if (filters.vehicle_id) {
        query += ' AND vehicle_id = $2';
        values.push(filters.vehicle_id);
      }

      if (filters.priority) {
        const paramIndex = values.length + 1;
        query += ` AND priority = $${paramIndex}`;
        values.push(filters.priority);
      }

      if (filters.maintenance_type) {
        const paramIndex = values.length + 1;
        query += ` AND maintenance_type = $${paramIndex}`;
        values.push(filters.maintenance_type);
      }

      query += ' ORDER BY scheduled_date ASC';

      const result = await pool.query(query, values);

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Schedules fetched successfully',
        { count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to fetch schedules',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get schedule by ID
   */
  static async getScheduleById(scheduleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Fetching schedule by ID',
        { scheduleId }
      );

      const query = 'SELECT * FROM maintenance_schedules WHERE id = $1';
      const result = await pool.query(query, [scheduleId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-db',
          'Schedule not found',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Schedule fetched successfully',
        { scheduleId, vehicle_id: result.rows[0].vehicle_id }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to fetch schedule by ID',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }

  /**
   * Get schedules for a specific vehicle
   */
  static async getSchedulesByVehicleId(vehicleId, filters = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Fetching schedules for vehicle',
        { vehicleId, filters }
      );

      const query = `
        SELECT * FROM maintenance_schedules 
        WHERE vehicle_id = $1 AND status = $2
        ORDER BY scheduled_date ASC
      `;

      const result = await pool.query(query, [vehicleId, filters.status || 'pending']);

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Vehicle schedules fetched successfully',
        { vehicleId, count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to fetch vehicle schedules',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }

  /**
   * Update maintenance schedule
   */
  static async updateSchedule(scheduleId, scheduleData) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Updating schedule',
        { scheduleId }
      );

      const updates = [];
      const values = [];
      let paramCount = 1;

      for (const [key, value] of Object.entries(scheduleData)) {
        if (value !== undefined && key !== 'id') {
          updates.push(`${key} = $${paramCount}`);
          values.push(value);
          paramCount++;
        }
      }

      if (updates.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-db',
          'No fields to update',
          { scheduleId }
        );
        return await this.getScheduleById(scheduleId);
      }

      updates.push(`updated_at = $${paramCount}`);
      values.push(new Date());
      values.push(scheduleId);

      const query = `
        UPDATE maintenance_schedules SET ${updates.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *;
      `;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-db',
          'Schedule not found for update',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Schedule updated successfully',
        { scheduleId, updatedFields: Object.keys(scheduleData) }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to update schedule',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }

  /**
   * Delete (complete) maintenance schedule
   */
  static async completeSchedule(scheduleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Completing schedule',
        { scheduleId }
      );

      const query = `
        UPDATE maintenance_schedules 
        SET status = $1, completion_date = $2, updated_at = $3
        WHERE id = $4 
        RETURNING *;
      `;

      const result = await pool.query(query, [
        'completed',
        new Date(),
        new Date(),
        scheduleId
      ]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-db',
          'Schedule not found for completion',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-db',
        'Schedule completed successfully',
        { scheduleId }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-db',
        'Failed to complete schedule',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }
}

module.exports = ScheduleDB;
