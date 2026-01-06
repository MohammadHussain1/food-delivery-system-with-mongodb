const express = require('express');
const menuItemController = require('../controllers/menuItem.controller');
const { createMenuItemSchema, updateMenuItemSchema, listMenuItemsSchema } = require('../validation/menuItem.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

router.post('/', validate(createMenuItemSchema), menuItemController.createMenuItem);
router.get('/restaurant/:restaurantId', validate(listMenuItemsSchema, 'query'), menuItemController.getMenuItemsByRestaurant);
router.get('/:id', menuItemController.getMenuItemById);
router.put('/:id', validate(updateMenuItemSchema), menuItemController.updateMenuItem);
router.delete('/:id', menuItemController.deleteMenuItem);

module.exports = router;