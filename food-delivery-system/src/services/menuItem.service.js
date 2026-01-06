const menuItemRepository = require('../repositories/menuItem.repository');

class MenuItemService {
  async createMenuItem(menuItemData) {
    return await menuItemRepository.create(menuItemData);
  }

  async getMenuItemById(id) {
    return await menuItemRepository.findById(id);
  }

  async getMenuItemsByRestaurant(filters = {}, limit = 100, skip = 0) {
    return await menuItemRepository.findAllWithFilters(filters, limit, skip);
  }

  async getMenuItemCount(filters = {}) {
    return await menuItemRepository.countWithFilters(filters);
  }

  async updateMenuItem(id, menuItemData) {
    return await menuItemRepository.updateById(id, menuItemData);
  }

  async deleteMenuItem(id) {
    return await menuItemRepository.updateById(id, { isAvailable: false });
  }
}

module.exports = new MenuItemService();