const restaurantService = require('../services/restaurant.service');
const { createRestaurantSchema, updateRestaurantSchema } = require('../validation/restaurant.validation');
const { validate } = require('../middleware/validation.middleware');

class RestaurantController {
  async createRestaurant(req, res) {
    try {
      const restaurant = await restaurantService.createRestaurant(req.validatedBody);
      res.status(201).json(restaurant);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getRestaurantById(req, res) {
    try {
      const restaurant = await restaurantService.getRestaurantById(req.params.id);
      if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found' });
      }
      res.json(restaurant);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAllRestaurants(req, res) {
    try {
      const page = parseInt(req.validatedQuery?.page) || 1;
      const limit = parseInt(req.validatedQuery?.limit) || 20;
      const skip = (page - 1) * limit;
      const search = req.validatedQuery?.search || '';
      const zone = req.validatedQuery?.zone || '';
      
      const filters = {};
      
      if (search) {
        filters.$or = [
          { name: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (zone) {
        filters.zone = zone;
      }
      
      filters.isActive = true;
      
      const restaurants = await restaurantService.getAllRestaurants(filters, limit, skip);
      const total = await restaurantService.getRestaurantCount(filters);
      
      res.json({
        restaurants,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateRestaurant(req, res) {
    try {
      const restaurant = await restaurantService.updateRestaurant(req.params.id, req.validatedBody);
      if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found' });
      }
      res.json(restaurant);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async deleteRestaurant(req, res) {
    try {
      const restaurant = await restaurantService.deleteRestaurant(req.params.id);
      if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found' });
      }
      res.json({ message: 'Restaurant deactivated successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new RestaurantController();