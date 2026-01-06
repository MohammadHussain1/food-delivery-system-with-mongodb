const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  zone: {
    type: String,
    required: true,
    enum: ['Urban', 'Suburban', 'Remote']
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Restaurant', restaurantSchema);