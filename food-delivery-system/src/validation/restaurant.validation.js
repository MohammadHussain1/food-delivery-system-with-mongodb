const Joi = require('joi');

const createRestaurantSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  location: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required()
  }).required(),
  zone: Joi.string().valid('Urban', 'Suburban', 'Remote').required(),
  isActive: Joi.boolean().optional()
});

const updateRestaurantSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  location: Joi.object({
    lat: Joi.number().min(-90).max(90).optional(),
    lng: Joi.number().min(-180).max(180).optional()
  }).optional(),
  zone: Joi.string().valid('Urban', 'Suburban', 'Remote').optional(),
  isActive: Joi.boolean().optional()
});

const listRestaurantsSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().optional(),
  zone: Joi.string().valid('Urban', 'Suburban', 'Remote').optional()
});

module.exports = {
  createRestaurantSchema,
  updateRestaurantSchema,
  listRestaurantsSchema
};