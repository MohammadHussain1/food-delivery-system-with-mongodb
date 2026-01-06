const express = require('express');
const restaurantController = require('../controllers/restaurant.controller');
const { createRestaurantSchema, updateRestaurantSchema, listRestaurantsSchema } = require('../validation/restaurant.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

router.post('/', validate(createRestaurantSchema), restaurantController.createRestaurant);
router.get('/', validate(listRestaurantsSchema, 'query'), restaurantController.getAllRestaurants);
router.get('/:id', restaurantController.getRestaurantById);
router.put('/:id', validate(updateRestaurantSchema), restaurantController.updateRestaurant);
router.delete('/:id', restaurantController.deleteRestaurant);

module.exports = router;