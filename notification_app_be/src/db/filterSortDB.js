const Logger = require('../../../logging_middleware/logger');
const pool = require('./connection');

const logger = new Logger();

class FilterSortDB {
  /**
   * Get schedules with advanced filtering and sorting
   */
  static async getSchedulesAdvanced(filters = {}, sort = {}, pagination = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'filter-sort-db',
        'Fetching schedules with advanced filters and sorting',
        { filters, sort, pagination }
      );

      let query = `
        SELECT ms.*, v.vehicle_name, v.license_plate, v.vehicle_type
        FROM maintenance_schedules ms
        JOIN vehicles v ON ms.vehicle_id = v.id
        WHERE 1=1
      `;

      const values = [];
      let paramCount = 1;

      // Add filters
      if (filters.status) {
        query += ` AND ms.status = $${paramCount}`;
        values.push(filters.status);
        paramCount++;
      }

      if (filters.priority) {
        query += ` AND ms.priority = $${paramCount}`;
        values.push(filters.priority);
        paramCount++;
      }

      if (filters.vehicle_id) {
        query += ` AND ms.vehicle_id = $${paramCount}`;
        values.push(filters.vehicle_id);
        paramCount++;
      }

      if (filters.maintenance_type) {
        query += ` AND ms.maintenance_type = $${paramCount}`;
        values.push(filters.maintenance_type);
        paramCount++;
      }

      // Date range filtering
      if (filters.scheduled_date_from) {
        query += ` AND ms.scheduled_date >= $${paramCount}`;
        values.push(filters.scheduled_date_from);
        paramCount++;
      }

      if (filters.scheduled_date_to) {
        query += ` AND ms.scheduled_date <= $${paramCount}`;
        values.push(filters.scheduled_date_to);
        paramCount++;
      }

      // Cost range filtering
      if (filters.cost_from) {
        query += ` AND ms.cost_estimate >= $${paramCount}`;
        values.push(filters.cost_from);
        paramCount++;
      }

      if (filters.cost_to) {
        query += ` AND ms.cost_estimate <= $${paramCount}`;
        values.push(filters.cost_to);
        paramCount++;
      }

      // Search in maintenance_type and description
      if (filters.search) {
        const searchTerm = `%${filters.search}%`;
        query += ` AND (ms.maintenance_type ILIKE $${paramCount} OR ms.description ILIKE $${paramCount})`;
        values.push(searchTerm);
        paramCount++;
      }

      // Add sorting
      const sortBy = sort.sortBy || 'scheduled_date';
      const sortOrder = (sort.sortOrder || 'ASC').toUpperCase();

      const validSortFields = [
        'scheduled_date',
        'priority',
        'cost_estimate',
        'vehicle_name',
        'maintenance_type',
        'status'
      ];

      if (validSortFields.includes(sortBy)) {
        query += ` ORDER BY ms.${sortBy} ${sortOrder}`;
      } else {
        query += ` ORDER BY ms.scheduled_date ASC`;
      }

      // Add pagination
      const limit = pagination.limit || 20;
      const offset = pagination.offset || 0;

      query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
      values.push(limit, offset);

      const result = await pool.query(query, values);

      // Get total count
      let countQuery = `
        SELECT COUNT(*) as total
        FROM maintenance_schedules ms
        JOIN vehicles v ON ms.vehicle_id = v.id
        WHERE 1=1
      `;

      const countValues = [];
      let countParamCount = 1;

      // Apply same filters to count query
      if (filters.status) {
        countQuery += ` AND ms.status = $${countParamCount}`;
        countValues.push(filters.status);
        countParamCount++;
      }

      if (filters.priority) {
        countQuery += ` AND ms.priority = $${countParamCount}`;
        countValues.push(filters.priority);
        countParamCount++;
      }

      if (filters.vehicle_id) {
        countQuery += ` AND ms.vehicle_id = $${countParamCount}`;
        countValues.push(filters.vehicle_id);
        countParamCount++;
      }

      if (filters.maintenance_type) {
        countQuery += ` AND ms.maintenance_type = $${countParamCount}`;
        countValues.push(filters.maintenance_type);
        countParamCount++;
      }

      if (filters.scheduled_date_from) {
        countQuery += ` AND ms.scheduled_date >= $${countParamCount}`;
        countValues.push(filters.scheduled_date_from);
        countParamCount++;
      }

      if (filters.scheduled_date_to) {
        countQuery += ` AND ms.scheduled_date <= $${countParamCount}`;
        countValues.push(filters.scheduled_date_to);
        countParamCount++;
      }

      if (filters.cost_from) {
        countQuery += ` AND ms.cost_estimate >= $${countParamCount}`;
        countValues.push(filters.cost_from);
        countParamCount++;
      }

      if (filters.cost_to) {
        countQuery += ` AND ms.cost_estimate <= $${countParamCount}`;
        countValues.push(filters.cost_to);
        countParamCount++;
      }

      if (filters.search) {
        const searchTerm = `%${filters.search}%`;
        countQuery += ` AND (ms.maintenance_type ILIKE $${countParamCount} OR ms.description ILIKE $${countParamCount})`;
        countValues.push(searchTerm);
        countParamCount++;
      }

      const countResult = await pool.query(countQuery, countValues);
      const total = parseInt(countResult.rows[0].total);

      await logger.Log(
        'backend',
        'info',
        'filter-sort-db',
        'Advanced schedules fetched',
        { count: result.rows.length, total, sortBy, sortOrder }
      );

      return {
        data: result.rows,
        pagination: {
          total,
          limit,
          offset,
          page: Math.floor(offset / limit) + 1,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'filter-sort-db',
        'Failed to fetch schedules with advanced filters',
        { error: error.message }
      );
      throw error;
    }
  }
}

module.exports = FilterSortDB;
