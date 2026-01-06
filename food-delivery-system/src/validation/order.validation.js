const Joi = require('joi');

const createOrderSchema = Joi.object({
  customerId: Joi.string().required(),
  restaurantId: Joi.string().required(),
  items: Joi.array().items(
    Joi.object({
      itemId: Joi.string().required(),
      qty: Joi.number().min(1).required()
    })
  ).min(1).required(),
  deliveryLocation: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required()
  }).optional(),
  promoCode: Joi.string().optional()
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('ORDER_PLACED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED').required(),
  eventData: Joi.object().optional()
});

const listOrdersSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().optional(),
  customerId: Joi.string().optional(),
  restaurantId: Joi.string().optional(),
  minTotal: Joi.number().min(0).optional(),
  maxTotal: Joi.number().min(0).optional(),
  zone: Joi.string().optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional()
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  listOrdersSchema
};