const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phone: {
    type: String,
    required: true
  },
  vehicleType: {
    type: String,
    required: true,
    enum: ['BICYCLE', 'SCOOTER', 'CAR', 'MOTORBIKE']
  },
  licensePlate: String,
  location: {
    lat: Number,
    lng: Number
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalDeliveries: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for better query performance
driverSchema.index({ isAvailable: 1 });
driverSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Driver', driverSchema);