const Logger = require('../../../logging_middleware/logger');
const VehicleService = require('../services/vehicleService');
const ValidationUtils = require('../utils/validation');

const logger = new Logger();

class VehicleController {
  /**
   * Create a new vehicle
   * POST /api/vehicles
   */
  static async createVehicle(req, res) {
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
      } = req.body;

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Create vehicle request received',
        { license_plate, vehicle_name }
      );

      // Validate required fields
      if (!vehicle_name || !vehicle_type || !license_plate) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Missing required fields for vehicle creation',
          { vehicle_name, vehicle_type, license_plate }
        );

        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicle_name, vehicle_type, license_plate'
        });
      }

      // Create vehicle
      const vehicle = await VehicleService.createVehicle({
        vehicle_name,
        vehicle_type,
        license_plate,
        registration_date,
        mileage,
        fuel_type,
        engine_capacity,
        owner_name,
        contact_number
      });

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Vehicle created successfully',
        { vehicleId: vehicle.id, license_plate }
      );

      res.status(201).json({
        success: true,
        message: 'Vehicle created successfully',
        data: vehicle
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-controller',
        'Error creating vehicle',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get all vehicles
   * GET /api/vehicles
   */
  static async getAllVehicles(req, res) {
    try {
      const { vehicle_type, status } = req.query;

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Get all vehicles request received',
        { filters: { vehicle_type, status } }
      );

      const vehicles = await VehicleService.getAllVehicles({
        vehicle_type,
        status: status || 'active'
      });

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Vehicles retrieved successfully',
        { count: vehicles.length }
      );

      res.status(200).json({
        success: true,
        message: 'Vehicles retrieved successfully',
        data: vehicles,
        count: vehicles.length
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-controller',
        'Error retrieving vehicles',
        { error: error.message }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get vehicle by ID
   * GET /api/vehicles/:id
   */
  static async getVehicleById(req, res) {
    try {
      const { id } = req.params;

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Get vehicle by ID request received',
        { vehicleId: id }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Invalid vehicle ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid vehicle ID'
        });
      }

      const vehicle = await VehicleService.getVehicleById(id);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Vehicle not found',
          { vehicleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Vehicle retrieved successfully',
        { vehicleId: id }
      );

      res.status(200).json({
        success: true,
        message: 'Vehicle retrieved successfully',
        data: vehicle
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-controller',
        'Error retrieving vehicle',
        { error: error.message, vehicleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Update vehicle
   * PUT /api/vehicles/:id
   */
  static async updateVehicle(req, res) {
    try {
      const { id } = req.params;

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Update vehicle request received',
        { vehicleId: id, fields: Object.keys(req.body) }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Invalid vehicle ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid vehicle ID'
        });
      }

      const vehicle = await VehicleService.updateVehicle(id, req.body);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Vehicle not found for update',
          { vehicleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Vehicle updated successfully',
        { vehicleId: id }
      );

      res.status(200).json({
        success: true,
        message: 'Vehicle updated successfully',
        data: vehicle
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-controller',
        'Error updating vehicle',
        { error: error.message, vehicleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Delete vehicle
   * DELETE /api/vehicles/:id
   */
  static async deleteVehicle(req, res) {
    try {
      const { id } = req.params;

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Delete vehicle request received',
        { vehicleId: id }
      );

      if (!id || isNaN(id)) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Invalid vehicle ID provided',
          { id }
        );

        return res.status(400).json({
          success: false,
          error: 'Invalid vehicle ID'
        });
      }

      const vehicle = await VehicleService.deleteVehicle(id);

      if (!vehicle) {
        await logger.Log(
          'backend',
          'warn',
          'vehicle-controller',
          'Vehicle not found for deletion',
          { vehicleId: id }
        );

        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      await logger.Log(
        'backend',
        'info',
        'vehicle-controller',
        'Vehicle deleted successfully',
        { vehicleId: id }
      );

      res.status(200).json({
        success: true,
        message: 'Vehicle deleted successfully',
        data: vehicle
      });
    } catch (error) {
      await logger.Log(
        'backend',
        'error',
        'vehicle-controller',
        'Error deleting vehicle',
        { error: error.message, vehicleId: req.params.id }
      );

      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = VehicleController;
