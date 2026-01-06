const orderService = require('../services/order.service');
const { createOrderSchema, updateOrderStatusSchema } = require('../validation/order.validation');
const { validate } = require('../middleware/validation.middleware');

class OrderController {
  async createOrder(req, res) {
    try {
      const order = await orderService.createOrder(req.validatedBody);
      res.status(201).json({
        orderId: order._id,
        itemTotal: order.cost.itemTotal,
        distanceKm: order.distanceKm,
        distanceFee: order.cost.distanceFee,
        zone: order.zone,
        zoneFee: order.cost.zoneFee,
        peakMultiplier: order.cost.peakMultiplier,
        promoDiscount: order.cost.promoDiscount,
        finalTotal: order.cost.finalTotal,
        status: order.status
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getOrderById(req, res) {
    try {
      const order = await orderService.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrdersByCustomer(req, res) {
    try {
      const orders = await orderService.getOrdersByCustomer(req.params.customerId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrdersByRestaurant(req, res) {
    try {
      const orders = await orderService.getOrdersByRestaurant(req.params.restaurantId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAllOrders(req, res) {
    try {
      const page = parseInt(req.validatedQuery?.page) || 1;
      const limit = parseInt(req.validatedQuery?.limit) || 20;
      const skip = (page - 1) * limit;
      const search = req.validatedQuery?.search || '';
      
      const filters = {};
      
      if (search) {
        filters.$or = [
          { 'customerId.name': { $regex: search, $options: 'i' } },
          { 'restaurantId.name': { $regex: search, $options: 'i' } }
        ];
      }
      
      if (req.validatedQuery?.customerId) filters.customerId = req.validatedQuery.customerId;
      if (req.validatedQuery?.restaurantId) filters.restaurantId = req.validatedQuery.restaurantId;
      if (req.validatedQuery?.minTotal) filters['cost.finalTotal'] = { $gte: parseFloat(req.validatedQuery.minTotal) };
      if (req.validatedQuery?.maxTotal) filters['cost.finalTotal'] = { ...filters['cost.finalTotal'], $lte: parseFloat(req.validatedQuery.maxTotal) };
      if (req.validatedQuery?.zone) filters.zone = req.validatedQuery.zone;
      
      if (req.validatedQuery?.startDate || req.validatedQuery?.endDate) {
        filters.createdAt = {};
        if (req.validatedQuery?.startDate) filters.createdAt.$gte = new Date(req.validatedQuery.startDate);
        if (req.validatedQuery?.endDate) filters.createdAt.$lte = new Date(req.validatedQuery.endDate);
      }
      
      const orders = await orderService.getAllOrders(filters, limit, skip);
      const total = await orderService.getOrderCount(filters);
      
      res.json({
        orders,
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

  // New methods for order tracking
  async updateOrderStatus(req, res) {
    try {
      const { status, eventData } = req.validatedBody;
      const order = await orderService.updateOrderStatus(req.params.id, status, eventData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getTrackingInfo(req, res) {
    try {
      const order = await orderService.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      res.json({
        orderId: order._id,
        status: order.status,
        trackingEvents: order.trackingEvents,
        driver: order.driverId
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new OrderController();