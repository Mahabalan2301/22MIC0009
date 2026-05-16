const Logger = require('../../../logging_middleware/logger');
const VehicleDB = require('../db/vehicleDB');

const logger = new Logger();

class VehicleService {
  /**
   * Initialize vehicle database
   */
  static async initialize() {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Initializing vehicle service',
        {}
      );

      await VehicleDB.initializeTable();

      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Vehicle service initialized',
        {}
      );
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
        'Failed to initialize vehicle service',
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
      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Creating vehicle',
        { license_plate: vehicleData.license_plate }
      );

      const vehicle = await VehicleDB.createVehicle(vehicleData);

      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Vehicle created successfully',
        { vehicleId: vehicle.id }
      );

      return vehicle;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
        'Failed to create vehicle',
        { error: error.message }
      );
      throw error;
    }
  }

  /**
   * Get all vehicles with optional filters
   */
  static async getAllVehicles(filters) {
    try {
      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Fetching all vehicles',
        { filters }
      );

      const vehicles = await VehicleDB.getAllVehicles(filters);

      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Vehicles fetched',
        { count: vehicles.length }
      );

      return vehicles;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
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
        'vehicle-service',
        'Fetching vehicle by ID',
        { vehicleId }
      );

      const vehicle = await VehicleDB.getVehicleById(vehicleId);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-service',
          'Vehicle not found',
          { vehicleId }
        );
        return null;
      }

      return vehicle;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
        'Failed to fetch vehicle',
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
        'vehicle-service',
        'Updating vehicle',
        { vehicleId, fields: Object.keys(vehicleData) }
      );

      const vehicle = await VehicleDB.updateVehicle(vehicleId, vehicleData);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-service',
          'Vehicle not found for update',
          { vehicleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Vehicle updated successfully',
        { vehicleId }
      );

      return vehicle;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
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
        'vehicle-service',
        'Deleting vehicle',
        { vehicleId }
      );

      const vehicle = await VehicleDB.deleteVehicle(vehicleId);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-service',
          'Vehicle not found for deletion',
          { vehicleId }
        );
        return null;
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-service',
        'Vehicle deleted successfully',
        { vehicleId }
      );

      return vehicle;
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-service',
        'Failed to delete vehicle',
        { error: error.message, vehicleId }
      );
      throw error;
    }
  }
}

module.exports = VehicleService;
