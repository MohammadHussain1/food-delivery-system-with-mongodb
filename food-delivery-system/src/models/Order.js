const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  qty: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
});

const orderCostSchema = new mongoose.Schema({
  itemTotal: {
    type: Number,
    required: true,
    min: 0
  },
  distanceFee: {
    type: Number,
    required: true,
    min: 0
  },
  zoneFee: {
    type: Number,
    required: true,
    min: 0
  },
  peakMultiplier: {
    type: Number,
    required: true,
    min: 1
  },
  promoDiscount: {
    type: Number,
    required: true,
    min: 0
  },
  finalTotal: {
    type: Number,
    required: true,
    min: 0
  }
});

// New schema for order tracking events
const orderTrackingEventSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
    enum: ['ORDER_PLACED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  location: {
    lat: Number,
    lng: Number
  },
  notes: String
});

const orderSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  items: [orderItemSchema],
  distanceKm: {
    type: Number,
    required: true,
    min: 0
  },
  zone: {
    type: String,
    required: true
  },
  cost: {
    type: orderCostSchema,
    required: true
  },
  // New fields for order tracking
  status: {
    type: String,
    required: true,
    enum: ['ORDER_PLACED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
    default: 'ORDER_PLACED'
  },
  trackingEvents: [orderTrackingEventSchema],
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  },
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Add index for better query performance
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ restaurantId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);