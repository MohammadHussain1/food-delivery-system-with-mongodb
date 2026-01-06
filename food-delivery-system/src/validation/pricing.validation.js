const Joi = require('joi');

const updatePricingSchema = Joi.object({
  distanceSlabs: Joi.array().items(
    Joi.object({
      minKm: Joi.number().min(0).required(),
      maxKm: Joi.number().greater(Joi.ref('minKm')).required(),
      fee: Joi.number().min(0).required()
    })
  ).optional(),
  zoneFees: Joi.object({
    Urban: Joi.number().min(0).optional(),
    Suburban: Joi.number().min(0).optional(),
    Remote: Joi.number().min(0).optional()
  }).optional(),
  peakHours: Joi.array().items(
    Joi.object({
      startTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      endTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      multiplier: Joi.number().min(1).required()
    })
  ).optional(),
  promos: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      type: Joi.string().valid('FIRST_ORDER', 'RESTAURANT', 'ZONE').required(),
      restaurantId: Joi.string().optional(),
      zone: Joi.string().optional(),
      discountPercent: Joi.number().min(0).max(100).optional(),
      flatAmount: Joi.number().min(0).optional(),
      minOrderValue: Joi.number().min(0).optional(),
      isActive: Joi.boolean().optional()
    })
  ).optional()
});

module.exports = {
  updatePricingSchema
};