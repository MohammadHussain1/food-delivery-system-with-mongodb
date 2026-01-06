const BaseRepository = require('./base.repository');
const Restaurant = require('../models/Restaurant');

class RestaurantRepository extends BaseRepository {
  constructor() {
    super(Restaurant);
  }

  async findActiveRestaurants() {
    return await this.model.find({ isActive: true });
  }
}

module.exports = new RestaurantRepository();