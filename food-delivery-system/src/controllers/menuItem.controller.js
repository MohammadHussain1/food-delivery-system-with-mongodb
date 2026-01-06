const menuItemService = require('../services/menuItem.service');
const { createMenuItemSchema, updateMenuItemSchema } = require('../validation/menuItem.validation');
const { validate } = require('../middleware/validation.middleware');

class MenuItemController {
  async createMenuItem(req, res) {
    try {
      const menuItem = await menuItemService.createMenuItem(req.validatedBody);
      res.status(201).json(menuItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getMenuItemById(req, res) {
    try {
      const menuItem = await menuItemService.getMenuItemById(req.params.id);
      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.json(menuItem);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getMenuItemsByRestaurant(req, res) {
    try {
      const page = parseInt(req.validatedQuery?.page) || 1;
      const limit = parseInt(req.validatedQuery?.limit) || 20;
      const skip = (page - 1) * limit;
      const search = req.validatedQuery?.search || '';
      
      const filters = { restaurantId: req.params.restaurantId };
      
      if (search) {
        filters.$or = [
          { name: { $regex: search, $options: 'i' } }
        ];
      }
      
      filters.isAvailable = true;
      
      const menuItems = await menuItemService.getMenuItemsByRestaurant(filters, limit, skip);
      const total = await menuItemService.getMenuItemCount(filters);
      
      res.json({
        menuItems,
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

  async updateMenuItem(req, res) {
    try {
      const menuItem = await menuItemService.updateMenuItem(req.params.id, req.validatedBody);
      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.json(menuItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async deleteMenuItem(req, res) {
    try {
      const menuItem = await menuItemService.deleteMenuItem(req.params.id);
      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.json({ message: 'Menu item marked as unavailable' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new MenuItemController();