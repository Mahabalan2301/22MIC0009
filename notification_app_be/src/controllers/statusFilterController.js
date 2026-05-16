const Logger = require('../../../logging_middleware/logger');
const StatusUpdateDB = require('../db/statusUpdateDB');
const FilterSortDB = require('../db/filterSortDB');

const logger = new Logger();

class StatusFilterController {
  /**
   * Update schedule status
   * PUT /api/schedules/:id/status
   */
  static async updateScheduleStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, actual_cost, cancellation_reason } = req.body;

      await logger.Log(
        'backend',
        'info',
        'status-controller',
        'Update status request received',
        { scheduleId: id, newStatus: status }
      );

      if (!status) {
        await logger.Log(
          'backend',
          'warn',
          'status-controller',
          'Status field is required',
          { scheduleId: id }
        );

        return res.status(400).json({
          success: false,
          error: 'Status field is required'
        });
      }

      const validStatuses = ['pending', 'in-progress', 'completed', 'overdue', 'cancelled'];
      if (!validStatuses.includes(status)) {
        await logger.Log(
          'backend',
          'warn',
          'status-controller',
          'Invalid status value',
          { scheduleId: id, status }
        );

        return res.status(400).json({
          success: false,
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }

      const schedule = await StatusUpdateDB.updateScheduleStatus(
        id,
        status,
        { actual_cost, cancellation_reason }
      );

      if (!schedule) {
        await logger.Log(
          'backend',
          'warn',
          'status-controller',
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
        'status-controller',
        'Schedule status updated successfully',
        { scheduleId: id, newStatus: status }
      );

      res.status(200).json({
        success: true,
        message: 'Schedule status updated successfully',
        data: schedule
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-controller',
        'Error updating schedule status',
        { error: error.message, scheduleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Check and mark overdue schedules
   * POST /api/schedules/check-overdue
   */
  static async checkOverdue(req, res) {
    try {
      await logger.Log(
        'backend',
        'info',
        'status-controller',
        'Check overdue request received',
        {}
      );

      const overdue = await StatusUpdateDB.checkAndMarkOverdue();

      await logger.Log(
        'backend',
        'info',
        'status-controller',
        'Overdue schedules checked',
        { count: overdue.length }
      );

      res.status(200).json({
        success: true,
        message: 'Overdue schedules checked and marked',
        data: overdue,
        count: overdue.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-controller',
        'Error checking overdue schedules',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get schedules by status
   * GET /api/schedules/status/:status
   */
  static async getSchedulesByStatus(req, res) {
    try {
      const { status } = req.params;

      await logger.Log(
        'backend',
        'info',
        'status-controller',
        'Get schedules by status request received',
        { status }
      );

      const validStatuses = ['pending', 'in-progress', 'completed', 'overdue', 'cancelled'];
      if (!validStatuses.includes(status)) {
        await logger.Log(
          'backend',
          'warn',
          'status-controller',
          'Invalid status filter',
          { status }
        );

        return res.status(400).json({
          success: false,
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }

      const schedules = await StatusUpdateDB.getSchedulesByStatus(status);

      await logger.Log(
        'backend',
        'info',
        'status-controller',
        'Schedules by status retrieved',
        { status, count: schedules.length }
      );

      res.status(200).json({
        success: true,
        message: `${status.charAt(0).toUpperCase() + status.slice(1)} schedules retrieved`,
        data: schedules,
        count: schedules.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'status-controller',
        'Error getting schedules by status',
        { error: error.message, status: req.params.status }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get schedules with advanced filtering and sorting
   * GET /api/schedules/search?status=pending&priority=high&sortBy=scheduled_date&sortOrder=ASC&limit=20&offset=0
   */
  static async searchSchedules(req, res) {
    try {
      const {
        status,
        priority,
        vehicle_id,
        maintenance_type,
        scheduled_date_from,
        scheduled_date_to,
        cost_from,
        cost_to,
        search,
        sortBy,
        sortOrder,
        limit,
        offset
      } = req.query;

      await logger.Log(
        'backend',
        'info',
        'filter-controller',
        'Search schedules request received',
        { status, priority, sortBy }
      );

      const filters = {
        status,
        priority,
        vehicle_id,
        maintenance_type,
        scheduled_date_from,
        scheduled_date_to,
        cost_from: cost_from ? parseFloat(cost_from) : undefined,
        cost_to: cost_to ? parseFloat(cost_to) : undefined,
        search
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

      const sort = {
        sortBy: sortBy || 'scheduled_date',
        sortOrder: sortOrder || 'ASC'
      };

      const pagination = {
        limit: Math.min(parseInt(limit) || 20, 100), // Max 100 per page
        offset: parseInt(offset) || 0
      };

      const result = await FilterSortDB.getSchedulesAdvanced(filters, sort, pagination);

      await logger.Log(
        'backend',
        'info',
        'filter-controller',
        'Schedules search completed',
        {
          filters: Object.keys(filters).length,
          results: result.data.length,
          total: result.pagination.total,
          sortBy
        }
      );

      res.status(200).json({
        success: true,
        message: 'Schedules searched successfully',
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'filter-controller',
        'Error searching schedules',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = StatusFilterController;
