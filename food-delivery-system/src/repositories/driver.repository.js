const Driver = require('../models/Driver');

class DriverRepository {
  async create(driverData) {
    const driver = new Driver(driverData);
    return await driver.save();
  }

  async findById(id) {
    return await Driver.findById(id);
  }

  async findByEmail(email) {
    return await Driver.findOne({ email });
  }

  async findAll() {
    return await Driver.find();
  }

  async findAvailableDrivers() {
    return await Driver.find({ isAvailable: true });
  }

  async findNearestDrivers(location, limit = 10) {
    // Find available drivers near the specified location
    return await Driver.find({
      isAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [location.lng, location.lat]
          },
          $maxDistance: 5000 // Within 5km
        }
      }
    }).limit(limit);
  }

  async update(driverId, updateData) {
    return await Driver.findByIdAndUpdate(
      driverId,
      { 
        ...updateData,
        updatedAt: new Date()
      },
      { new: true }
    );
  }

  async updateDriverLocation(driverId, location) {
    return await Driver.findByIdAndUpdate(
      driverId,
      { 
        location,
        updatedAt: new Date()
      },
      { new: true }
    );
  }

  async updateDriverStatus(driverId, isAvailable) {
    return await Driver.findByIdAndUpdate(
      driverId,
      { 
        isAvailable,
        updatedAt: new Date()
      },
      { new: true }
    );
  }

  async assignDelivery(driverId) {
    return await Driver.findByIdAndUpdate(
      driverId,
      { 
        $inc: { totalDeliveries: 1 },
        isAvailable: false,
        updatedAt: new Date()
      },
      { new: true }
    );
  }

  async completeDelivery(driverId, rating = null) {
    const update = {
      isAvailable: true,
      updatedAt: new Date()
    };

    if (rating !== null) {
      // Update rating - this is a simplified approach
      // In a production system, you'd want a more sophisticated rating system
      const driver = await Driver.findById(driverId);
      if (driver) {
        const currentRating = driver.rating || 0;
        const totalDeliveries = driver.totalDeliveries || 1;
        update.rating = ((currentRating * (totalDeliveries - 1)) + rating) / totalDeliveries;
      }
    }

    return await Driver.findByIdAndUpdate(driverId, update, { new: true });
  }

  async deleteById(id) {
    return await Driver.findByIdAndDelete(id);
  }
}

module.exports = new DriverRepository();