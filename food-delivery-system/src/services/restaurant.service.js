const restaurantRepository = require('../repositories/restaurant.repository');

class RestaurantService {
  async createRestaurant(restaurantData) {
    return await restaurantRepository.create(restaurantData);
  }

  async getRestaurantById(id) {
    return await restaurantRepository.findById(id);
  }

  async getAllRestaurants(filters = {}, limit = 100, skip = 0) {
    return await restaurantRepository.findAllWithFilters(filters, limit, skip);
  }

  async getRestaurantCount(filters = {}) {
    return await restaurantRepository.countWithFilters(filters);
  }

  async updateRestaurant(id, restaurantData) {
    return await restaurantRepository.updateById(id, restaurantData);
  }

  async deleteRestaurant(id) {
    return await restaurantRepository.updateById(id, { isActive: false });
  }
}

module.exports = new RestaurantService();