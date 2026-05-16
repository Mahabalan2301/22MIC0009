const Logger = require('../../../logging_middleware/logger');
const ScheduleService = require('../services/scheduleService');

const logger = new Logger();

class ScheduleController {
  /**
   * Create a new maintenance schedule
   * POST /api/schedules
   */
  static async createSchedule(req, res) {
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
      } = req.body;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Create schedule request received',
        { vehicle_id, maintenance_type }
      );

      // Validate required fields
      if (!vehicle_id || !maintenance_type || !scheduled_date) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Missing required fields for schedule creation',
          { vehicle_id, maintenance_type, scheduled_date }
        );

        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicle_id, maintenance_type, scheduled_date'
        });
      }

      // Validate vehicle_id is a number
      if (isNaN(vehicle_id)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid vehicle ID format',
          { vehicle_id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid vehicle_id format'
        });
      }

      // Validate date format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(scheduled_date)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid date format',
          { scheduled_date }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid date format. Use YYYY-MM-DD'
        });
      }

      // Create schedule
      const schedule = await ScheduleService.createSchedule({
        vehicle_id,
        maintenance_type,
        scheduled_date,
        priority: priority || 'medium',
        description,
        assigned_to,
        cost_estimate,
        notes
      });

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Schedule created successfully',
        { scheduleId: schedule.id, vehicle_id }
      );

      res.status(201).json({
        success: true,
        message: 'Maintenance schedule created successfully',
        data: schedule
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error creating schedule',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get all schedules
   * GET /api/schedules
   */
  static async getAllSchedules(req, res) {
    try {
      const { vehicle_id, priority, maintenance_type, status } = req.query;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Get all schedules request received',
        { filters: { vehicle_id, priority, maintenance_type, status } }
      );

      const schedules = await ScheduleService.getAllSchedules({
        vehicle_id,
        priority,
        maintenance_type,
        status: status || 'pending'
      });

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Schedules retrieved successfully',
        { count: schedules.length }
      );

      res.status(200).json({
        success: true,
        message: 'Maintenance schedules retrieved successfully',
        data: schedules,
        count: schedules.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error retrieving schedules',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get schedule by ID
   * GET /api/schedules/:id
   */
  static async getScheduleById(req, res) {
    try {
      const { id } = req.params;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Get schedule by ID request received',
        { scheduleId: id }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid schedule ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid schedule ID'
        });
      }

      const schedule = await ScheduleService.getScheduleById(id);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Schedule not found',
          { scheduleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Schedule not found'
        });
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Schedule retrieved successfully',
        { scheduleId: id }
      );

      res.status(200).json({
        success: true,
        message: 'Schedule retrieved successfully',
        data: schedule
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error retrieving schedule',
        { error: error.message, scheduleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get schedules for a vehicle
   * GET /api/schedules/vehicle/:vehicleId
   */
  static async getSchedulesByVehicleId(req, res) {
    try {
      const { vehicleId } = req.params;
      const { status } = req.query;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Get vehicle schedules request received',
        { vehicleId, status }
      );

      if (!vehicleId || isNaN(vehicleId)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid vehicle ID provided',
          { vehicleId }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid vehicle ID'
        });
      }

      const schedules = await ScheduleService.getSchedulesByVehicleId(vehicleId, {
        status: status || 'pending'
      });

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Vehicle schedules retrieved successfully',
        { vehicleId, count: schedules.length }
      );

      res.status(200).json({
        success: true,
        message: 'Vehicle schedules retrieved successfully',
        data: schedules,
        count: schedules.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error retrieving vehicle schedules',
        { error: error.message, vehicleId: req.params.vehicleId }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Update schedule
   * PUT /api/schedules/:id
   */
  static async updateSchedule(req, res) {
    try {
      const { id } = req.params;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Update schedule request received',
        { scheduleId: id, fields: Object.keys(req.body) }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid schedule ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid schedule ID'
        });
      }

      const schedule = await ScheduleService.updateSchedule(id, req.body);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Schedule not found for update',
          { scheduleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Schedule not found'
        });
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Schedule updated successfully',
        { scheduleId: id }
      );

      res.status(200).json({
        success: true,
        message: 'Schedule updated successfully',
        data: schedule
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error updating schedule',
        { error: error.message, scheduleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Complete schedule
   * POST /api/schedules/:id/complete
   */
  static async completeSchedule(req, res) {
    try {
      const { id } = req.params;
      const { actual_cost } = req.body;

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Complete schedule request received',
        { scheduleId: id }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Invalid schedule ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid schedule ID'
        });
      }

      const schedule = await ScheduleService.completeSchedule(id);

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'schedule-controller',
          'Schedule not found for completion',
          { scheduleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Schedule not found'
        });
      }

      // Update actual cost if provided
      if (actual_cost !== undefined) {
        await ScheduleService.updateSchedule(id, { actual_cost });
      }

      await logger.Log(
        'backend',
        'info',
        'schedule-controller',
        'Schedule completed successfully',
        { scheduleId: id, actual_cost }
      );

      res.status(200).json({
        success: true,
        message: 'Schedule completed successfully',
        data: schedule
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'schedule-controller',
        'Error completing schedule',
        { error: error.message, scheduleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = ScheduleController;
