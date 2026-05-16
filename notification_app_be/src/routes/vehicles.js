const express = require('express');
const Logger = require('../../../logging_middleware/logger');
const VehicleController = require('../controllers/vehicleController');

const router = express.Router();
const logger = new Logger();

// POST /api/vehicles - Create vehicle
router.post('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'POST /api/vehicles called',
    { license_plate: req.body.license_plate }
  );
  VehicleController.createVehicle(req, res);
});

// GET /api/vehicles - Get all vehicles
router.get('/', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/vehicles called',
    { query: req.query }
  );
  VehicleController.getAllVehicles(req, res);
});

// GET /api/vehicles/:id - Get vehicle by ID
router.get('/:id', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'GET /api/vehicles/:id called',
    { vehicleId: req.params.id }
  );
  VehicleController.getVehicleById(req, res);
});

// PUT /api/vehicles/:id - Update vehicle
router.put('/:id', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'PUT /api/vehicles/:id called',
    { vehicleId: req.params.id, fields: Object.keys(req.body) }
  );
  VehicleController.updateVehicle(req, res);
});

// DELETE /api/vehicles/:id - Delete vehicle
router.delete('/:id', async (req, res) => {
  await logger.Log(
    'backend',
    'info',
    'route',
    'DELETE /api/vehicles/:id called',
    { vehicleId: req.params.id }
  );
  VehicleController.deleteVehicle(req, res);
});

module.exports = router;
