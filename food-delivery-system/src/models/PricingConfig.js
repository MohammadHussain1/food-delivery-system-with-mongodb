const mongoose = require('mongoose');

const distanceSlabSchema = new mongoose.Schema({
  minKm: {
    type: Number,
    required: true
  },
  maxKm: {
    type: Number,
    required: true
  },
  fee: {
    type: Number,
    required: true
  }
});

const peakHourSchema = new mongoose.Schema({
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  multiplier: {
    type: Number,
    required: true
  }
});

const promoSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['FIRST_ORDER', 'RESTAURANT', 'ZONE']
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },
  zone: {
    type: String
  },
  discountPercent: {
    type: Number,
    min: 0,
    max: 100
  },
  flatAmount: {
    type: Number,
    min: 0
  },
  minOrderValue: {
    type: Number,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

const pricingConfigSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: 'GLOBAL_PRICING'
  },
  distanceSlabs: [distanceSlabSchema],
  zoneFees: {
    type: Map,
    of: Number
  },
  peakHours: [peakHourSchema],
  promos: [promoSchema]
});

module.exports = mongoose.model('PricingConfig', pricingConfigSchema);