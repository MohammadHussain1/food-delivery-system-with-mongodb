const express = require('express');
const orderController = require('../controllers/order.controller');
const { createOrderSchema, updateOrderStatusSchema, setEstimatedDeliveryTimeSchema, listOrdersSchema } = require('../validation/order.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/:id', orderController.getOrderById);
router.get('/customer/:customerId', orderController.getOrdersByCustomer);
router.get('/restaurant/:restaurantId', orderController.getOrdersByRestaurant);
router.get('/', validate(listOrdersSchema, 'query'), orderController.getAllOrders);

// Order management routes
router.put('/:id/status', validate(updateOrderStatusSchema), orderController.updateOrderStatus);

module.exports = router;