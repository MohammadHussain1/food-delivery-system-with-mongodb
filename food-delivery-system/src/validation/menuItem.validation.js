const Joi = require('joi');

const createMenuItemSchema = Joi.object({
  restaurantId: Joi.string().required(),
  name: Joi.string().min(1).max(100).required(),
  price: Joi.number().min(0).required(),
  isAvailable: Joi.boolean().optional()
});

const updateMenuItemSchema = Joi.object({
  restaurantId: Joi.string().optional(),
  name: Joi.string().min(1).max(100).optional(),
  price: Joi.number().min(0).optional(),
  isAvailable: Joi.boolean().optional()
});

const listMenuItemsSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().optional()
});

module.exports = {
  createMenuItemSchema,
  updateMenuItemSchema,
  listMenuItemsSchema
};