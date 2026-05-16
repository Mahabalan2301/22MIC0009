const Logger = require('../../../logging_middleware/logger');
const ScheduleDB = require('../db/scheduleDB');

const logger = new Logger();

class ScheduleService {
  /**
   * Initialize schedule database
   */
  static async initialize() {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Initializing schedule service',
        {}
      );

      await ScheduleDB.initializeTable();

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Schedule service initialized',
        {}
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to initialize schedule service',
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
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Creating maintenance schedule',
        { vehicle_id: scheduleData.vehicle_id, maintenance_type: scheduleData.maintenance_type }
      );

      const schedule = await ScheduleDB.createSchedule(scheduleData);

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Schedule created successfully',
        { scheduleId: schedule.id }
      );

      return schedule;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to create schedule',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get all schedules with optional filters
   */
  static async getAllSchedules(filters) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Fetching all schedules',
        { filters }
      );

      const schedules = await ScheduleDB.getAllSchedules(filters);

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Schedules fetched',
        { count: schedules.length }
      );

      return schedules;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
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
        'schedule-service',
        'Fetching schedule by ID',
        { scheduleId }
      );

      const schedule = await ScheduleDB.getScheduleById(scheduleId);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-service',
          'Schedule not found',
          { scheduleId }
        );
        return null;
      }

      return schedule;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to fetch schedule',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }

  /**
   * Get schedules for a vehicle
   */
  static async getSchedulesByVehicleId(vehicleId, filters = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Fetching schedules for vehicle',
        { vehicleId, filters }
      );

      const schedules = await ScheduleDB.getSchedulesByVehicleId(vehicleId, filters);

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Vehicle schedules fetched',
        { vehicleId, count: schedules.length }
      );

      return schedules;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to fetch vehicle schedules',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }

  /**
   * Update schedule
   */
  static async updateSchedule(scheduleId, scheduleData) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Updating schedule',
        { scheduleId, fields: Object.keys(scheduleData) }
      );

      const schedule = await ScheduleDB.updateSchedule(scheduleId, scheduleData);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-service',
          'Schedule not found for update',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Schedule updated successfully',
        { scheduleId }
      );

      return schedule;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to update schedule',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }

  /**
   * Complete schedule
   */
  static async completeSchedule(scheduleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Completing schedule',
        { scheduleId }
      );

      const schedule = await ScheduleDB.completeSchedule(scheduleId);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-service',
          'Schedule not found for completion',
          { scheduleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-service',
        'Schedule completed successfully',
        { scheduleId }
      );

      return schedule;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-service',
        'Failed to complete schedule',
        { error: error.message, scheduleId }
      );
      throw error;
    }
  }
}

module.exports = ScheduleService;
