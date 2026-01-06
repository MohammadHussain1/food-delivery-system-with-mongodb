const Joi = require('joi');

const createDriverSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(10).max(20).required(),
  vehicleType: Joi.string().valid('BICYCLE', 'SCOOTER', 'CAR', 'MOTORBIKE').required(),
  licensePlate: Joi.string().min(1).max(20).optional()
});

const updateDriverSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().min(10).max(20).optional(),
  vehicleType: Joi.string().valid('BICYCLE', 'SCOOTER', 'CAR', 'MOTORBIKE').optional(),
  licensePlate: Joi.string().min(1).max(20).optional(),
  isAvailable: Joi.boolean().optional()
});

const updateDriverLocationSchema = Joi.object({
  location: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required()
  }).required()
});

const updateDriverStatusSchema = Joi.object({
  isAvailable: Joi.boolean().required()
});

const completeDeliverySchema = Joi.object({
  orderId: Joi.string().required(),
  rating: Joi.number().min(1).max(5).optional()
});

module.exports = {
  createDriverSchema,
  updateDriverSchema,
  updateDriverLocationSchema,
  updateDriverStatusSchema,
  completeDeliverySchema
};