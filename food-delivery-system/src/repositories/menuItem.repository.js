const BaseRepository = require('./base.repository');
const MenuItem = require('../models/MenuItem');

class MenuItemRepository extends BaseRepository {
  constructor() {
    super(MenuItem);
  }

  async findByRestaurantId(restaurantId) {
    return await this.model.find({ restaurantId, isAvailable: true });
  }
}

module.exports = new MenuItemRepository();