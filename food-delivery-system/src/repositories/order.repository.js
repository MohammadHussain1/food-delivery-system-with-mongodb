const BaseRepository = require('./base.repository');
const Order = require('../models/Order');

class OrderRepository extends BaseRepository {
  constructor() {
    super(Order);
  }

  async findByCustomerId(customerId) {
    return await this.model.find({ customerId })
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name zone')
      .populate('items.itemId', 'name price');
  }

  async findByRestaurantId(restaurantId) {
    return await this.model.find({ restaurantId })
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name zone')
      .populate('items.itemId', 'name price');
  }

  async findAllWithFilters(filters = {}, limit = 100, skip = 0) {
    return await this.model.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('customerId', 'name email phone')
      .populate('restaurantId', 'name zone')
      .populate('items.itemId', 'name price');
  }

  async getOrderById(id) {
    return await this.model.findById(id)
      .populate('customerId', 'name email phone location')
      .populate('restaurantId', 'name zone location')
      .populate('items.itemId', 'name price')
      .populate('driverId', 'name phone vehicleType licensePlate rating');
  }

  async countWithFilters(filters = {}) {
    return await this.model.countDocuments(filters);
  }

  // New methods for order tracking
  async updateOrderStatus(orderId, status, eventData = {}) {
    const event = {
      status,
      timestamp: new Date(),
      ...eventData
    };

    const update = {
      status,
      updatedAt: new Date(),
      $push: { trackingEvents: event }
    };

    if (status === 'DELIVERED') {
      update.actualDeliveryTime = new Date();
    }

    return await this.model.findByIdAndUpdate(
      orderId,
      update,
      { new: true }
    ).populate('customerId', 'name email phone location')
      .populate('restaurantId', 'name zone location')
      .populate('items.itemId', 'name price')
      .populate('driverId', 'name phone vehicleType licensePlate rating');
  }

  async assignDriver(orderId, driverId) {
    return await this.model.findByIdAndUpdate(
      orderId,
      {
        driverId,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('customerId', 'name email phone location')
      .populate('restaurantId', 'name zone location')
      .populate('items.itemId', 'name price')
      .populate('driverId', 'name phone vehicleType licensePlate rating');
  }

  async setEstimatedDeliveryTime(orderId, estimatedTime) {
    return await this.model.findByIdAndUpdate(
      orderId,
      {
        estimatedDeliveryTime: estimatedTime,
        updatedAt: new Date()
      },
      { new: true }
    );
  }
}

module.exports = new OrderRepository();