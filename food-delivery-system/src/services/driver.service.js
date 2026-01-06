const driverRepository = require('../repositories/driver.repository');
const orderRepository = require('../repositories/order.repository');
const { calculateDistance } = require('../utils/haversine');

class DriverService {
  async createDriver(driverData) {
    // Validate required fields
    if (!driverData.name || !driverData.email || !driverData.phone || !driverData.vehicleType) {
      throw new Error('Missing required driver information');
    }

    // Check if driver with this email already exists
    const existingDriver = await driverRepository.findByEmail(driverData.email);
    if (existingDriver) {
      throw new Error('Driver with this email already exists');
    }

    return await driverRepository.create(driverData);
  }

  async getDriverById(id) {
    return await driverRepository.findById(id);
  }

  async getAllDrivers() {
    return await driverRepository.findAll();
  }

  async getAvailableDrivers() {
    return await driverRepository.findAvailableDrivers();
  }

  async updateDriverLocation(driverId, location) {
    if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      throw new Error('Invalid location data');
    }

    return await driverRepository.updateDriverLocation(driverId, location);
  }

  async updateDriverStatus(driverId, isAvailable) {
    return await driverRepository.updateDriverStatus(driverId, isAvailable);
  }

  async findNearestDrivers(order) {
    // Get restaurant location as starting point
    const restaurantLocation = order.restaurantId.location;
    
    if (!restaurantLocation || !restaurantLocation.lat || !restaurantLocation.lng) {
      throw new Error('Restaurant location not available');
    }

    return await driverRepository.findNearestDrivers(restaurantLocation, 10);
  }

  // Enhanced driver assignment algorithm
  async assignOrderToDriver(orderId) {
    // Get the order details
    const order = await orderRepository.getOrderById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Get restaurant location
    const restaurantLocation = order.restaurantId.location;
    if (!restaurantLocation || !restaurantLocation.lat || !restaurantLocation.lng) {
      throw new Error('Restaurant location not available');
    }

    // Get customer delivery location
    const customerLocation = order.customerId.location;
    if (!customerLocation || !customerLocation.lat || !customerLocation.lng) {
      throw new Error('Customer delivery location not available');
    }

    // Find available drivers
    const availableDrivers = await driverRepository.findAvailableDrivers();
    if (availableDrivers.length === 0) {
      throw new Error('No available drivers at this time');
    }

    // Calculate scores for each driver based on proximity and other factors
    const scoredDrivers = availableDrivers.map(driver => {
      // Skip drivers without location data
      if (!driver.location || !driver.location.lat || !driver.location.lng) {
        return {
          driver,
          score: 0,
          distanceToRestaurant: Infinity,
          distanceToCustomer: Infinity
        };
      }

      // Calculate distances
      const distanceToRestaurant = calculateDistance(
        { lat: driver.location.lat, lng: driver.location.lng },
        restaurantLocation
      );
      
      const distanceToCustomer = calculateDistance(
        { lat: driver.location.lat, lng: driver.location.lng },
        customerLocation
      );

      // Calculate score (higher is better)
      // Factors: proximity to restaurant (40%), proximity to customer (40%), rating (20%)
      const proximityScore = Math.max(0, 100 - (distanceToRestaurant * 2 + distanceToCustomer * 2));
      const ratingScore = (driver.rating || 0) * 20;
      const score = proximityScore * 0.8 + ratingScore * 0.2;

      return {
        driver,
        score,
        distanceToRestaurant,
        distanceToCustomer
      };
    });

    // Sort drivers by score (highest first)
    scoredDrivers.sort((a, b) => b.score - a.score);

    // Select the best driver
    const bestDriver = scoredDrivers[0];
    if (bestDriver.score === 0) {
      throw new Error('Unable to assign driver - no suitable drivers found');
    }

    const driverId = bestDriver.driver._id;

    // Assign the driver to the order
    const updatedOrder = await orderRepository.assignDriver(orderId, driverId);
    
    // Mark driver as unavailable
    await driverRepository.assignDelivery(driverId);
    
    // Add tracking event
    await orderRepository.updateOrderStatus(orderId, 'OUT_FOR_DELIVERY', {
      notes: `Order assigned to driver ${bestDriver.driver.name}`,
      driverAssignment: {
        driverId,
        driverName: bestDriver.driver.name,
        driverRating: bestDriver.driver.rating,
        distanceToRestaurant: bestDriver.distanceToRestaurant,
        distanceToCustomer: bestDriver.distanceToCustomer,
        assignmentScore: bestDriver.score
      }
    });

    return {
      order: updatedOrder,
      assignedDriver: bestDriver.driver,
      assignmentDetails: {
        distanceToRestaurant: bestDriver.distanceToRestaurant,
        distanceToCustomer: bestDriver.distanceToCustomer,
        score: bestDriver.score
      }
    };
  }

  async completeDelivery(driverId, orderId, rating = null) {
    // Mark order as delivered
    const updatedOrder = await orderRepository.updateOrderStatus(orderId, 'DELIVERED', {
      notes: `Order delivered by driver ${driverId}`
    });

    // Mark driver as available and update rating
    await driverRepository.completeDelivery(driverId, rating);

    return updatedOrder;
  }

  async updateDriver(driverId, updateData) {
    return await driverRepository.update(driverId, updateData);
  }

  async deleteDriver(driverId) {
    return await driverRepository.deleteById(driverId);
  }
}

module.exports = new DriverService();