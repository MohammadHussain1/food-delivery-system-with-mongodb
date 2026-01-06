const express = require('express');
const driverController = require('../controllers/driver.controller');
const { 
  createDriverSchema, 
  updateDriverSchema, 
  updateDriverLocationSchema, 
  updateDriverStatusSchema,
  completeDeliverySchema
} = require('../validation/driver.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

// Driver management routes
router.post('/', validate(createDriverSchema), driverController.createDriver);
router.get('/', driverController.getAllDrivers);
router.get('/available', driverController.getAvailableDrivers);
router.get('/:id', driverController.getDriverById);
router.put('/:id', validate(updateDriverSchema), driverController.updateDriver);
router.delete('/:id', driverController.deleteDriver);

// Driver location and status updates
router.put('/:id/location', validate(updateDriverLocationSchema), driverController.updateDriverLocation);
router.put('/:id/status', validate(updateDriverStatusSchema), driverController.updateDriverStatus);

// Order assignment and delivery completion
router.post('/:id/assign', driverController.assignOrderToDriver);
router.post('/:id/complete', validate(completeDeliverySchema), driverController.completeDelivery);

module.exports = router;