const express = require('express');
const customerController = require('../controllers/customer.controller');
const { createCustomerSchema, updateCustomerSchema, listCustomersSchema } = require('../validation/customer.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

router.post('/', validate(createCustomerSchema), customerController.createCustomer);
router.get('/', validate(listCustomersSchema, 'query'), customerController.getAllCustomers);
router.get('/:id', customerController.getCustomerById);
router.put('/:id', validate(updateCustomerSchema), customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

module.exports = router;