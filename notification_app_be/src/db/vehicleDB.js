const Logger = require('../../../logging_middleware/logger');
const pool = require('./connection');

const logger = new Logger();

class VehicleDB {
  /**
   * Create vehicles table if not exists
   */
  static async initializeTable() {
    try {
      const query = `
        CREATE TABLE IF NOT EXISTS vehicles (
          id SERIAL PRIMARY KEY,
          vehicle_name VARCHAR(255) NOT NULL,
          vehicle_type VARCHAR(100) NOT NULL,
          license_plate VARCHAR(20) UNIQUE NOT NULL,
          registration_date DATE,
          mileage INTEGER DEFAULT 0,
          fuel_type VARCHAR(50),
          engine_capacity VARCHAR(50),
          status VARCHAR(50) DEFAULT 'active',
          owner_name VARCHAR(255),
          contact_number VARCHAR(20),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `;

      await pool.query(query);
      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicles table initialized',
        { timestamp: new Date().toISOString() }
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to initialize vehicles table',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Create a new vehicle
   */
  static async createVehicle(vehicleData) {
    try {
      const {
        vehicle_name,
        vehicle_type,
        license_plate,
        registration_date,
        mileage,
        fuel_type,
        engine_capacity,
        owner_name,
        contact_number
      } = vehicleData;

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Creating new vehicle',
        { license_plate, vehicle_name }
      );

      const query = `
        INSERT INTO vehicles (
          vehicle_name, vehicle_type, license_plate, registration_date,
          mileage, fuel_type, engine_capacity, owner_name, contact_number
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
      `;

      const values = [
        vehicle_name,
        vehicle_type,
        license_plate,
        registration_date,
        mileage || 0,
        fuel_type,
        engine_capacity,
        owner_name,
        contact_number
      ];

      const result = await pool.query(query, values);

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicle created successfully',
        { vehicleId: result.rows[0].id, license_plate }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to create vehicle',
        { error: error.message, license_plate: vehicleData.license_plate }
      );
      throw error;
    }
  }

  /**
   * Get all vehicles
   */
  static async getAllVehicles(filters = {}) {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Fetching all vehicles',
        { filters }
      );

      let query = 'SELECT * FROM vehicles WHERE status = $1';
      const values = [filters.status || 'active'];

      if (filters.vehicle_type) {
        query += ' AND vehicle_type = $2';
        values.push(filters.vehicle_type);
      }

      query += ' ORDER BY created_at DESC';

      const result = await pool.query(query, values);

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicles fetched successfully',
        { count: result.rows.length }
      );

      return result.rows;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to fetch vehicles',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get vehicle by ID
   */
  static async getVehicleById(vehicleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Fetching vehicle by ID',
        { vehicleId }
      );

      const query = 'SELECT * FROM vehicles WHERE id = $1';
      const result = await pool.query(query, [vehicleId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-db',
          'Vehicle not found',
          { vehicleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicle fetched successfully',
        { vehicleId, license_plate: result.rows[0].license_plate }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to fetch vehicle by ID',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }

  /**
   * Update vehicle
   */
  static async updateVehicle(vehicleId, vehicleData) {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Updating vehicle',
        { vehicleId }
      );

      const updates = [];
      const values = [];
      let paramCount = 1;

      for (const [key, value] of Object.entries(vehicleData)) {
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
          'vehicle-db',
          'No fields to update',
          { vehicleId }
        );
        return await this.getVehicleById(vehicleId);
      }

      updates.push(`updated_at = $${paramCount}`);
      values.push(new Date());
      values.push(vehicleId);

      const query = `
        UPDATE vehicles SET ${updates.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *;
      `;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-db',
          'Vehicle not found for update',
          { vehicleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicle updated successfully',
        { vehicleId, updatedFields: Object.keys(vehicleData) }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to update vehicle',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }

  /**
   * Delete vehicle
   */
  static async deleteVehicle(vehicleId) {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Deleting vehicle',
        { vehicleId }
      );

      const query = 'UPDATE vehicles SET status = $1 WHERE id = $2 RETURNING *;';
      const result = await pool.query(query, ['deleted', vehicleId]);

      if (result.rows.length === 0) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-db',
          'Vehicle not found for deletion',
          { vehicleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-db',
        'Vehicle deleted successfully',
        { vehicleId, license_plate: result.rows[0].license_plate }
      );

      return result.rows[0];
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-db',
        'Failed to delete vehicle',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }
}

module.exports = VehicleDB;
