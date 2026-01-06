const orderRepository = require('../repositories/order.repository');
const customerRepository = require('../repositories/customer.repository');
const restaurantRepository = require('../repositories/restaurant.repository');
const menuItemRepository = require('../repositories/menuItem.repository');
const pricingConfigRepository = require('../repositories/pricingConfig.repository');
const driverRepository = require('../repositories/driver.repository');
const driverService = require('./driver.service');
const { calculateDistance } = require('../utils/haversine');

class OrderService {
  async createOrder(orderData) {
    const customer = await customerRepository.findById(orderData.customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    const restaurant = await restaurantRepository.findById(orderData.restaurantId);
    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    let itemTotal = 0;
    const orderItems = [];
    
    for (const item of orderData.items) {
      const menuItem = await menuItemRepository.findById(item.itemId);
      if (!menuItem) {
        throw new Error(`Menu item with id ${item.itemId} not found`);
      }
      
      if (menuItem.restaurantId.toString() !== orderData.restaurantId) {
        throw new Error(`Menu item ${menuItem.name} does not belong to this restaurant`);
      }
      
      if (!menuItem.isAvailable) {
        throw new Error(`Menu item ${menuItem.name} is not available right now`);
      }
      
      const itemPrice = menuItem.price * item.qty;
      itemTotal += itemPrice;
      
      orderItems.push({
        itemId: menuItem._id,
        qty: item.qty,
        price: menuItem.price
      });
    }

    // Use deliveryLocation if provided, otherwise use customer's location
    const deliveryLocation = orderData.deliveryLocation || customer.location;
    const distanceKm = calculateDistance(deliveryLocation, restaurant.location);
    
    const pricingConfig = await pricingConfigRepository.getGlobalPricing();
    if (!pricingConfig) {
      throw new Error('Pricing configuration not found - contact admin');
    }

    let distanceFee = 0;
    for (const slab of pricingConfig.distanceSlabs) {
      if (distanceKm >= slab.minKm && distanceKm < slab.maxKm) {
        distanceFee = slab.fee;
        break;
      }
    }

    const zoneFee = pricingConfig.zoneFees.get(restaurant.zone) || 0;

    let peakMultiplier = 1;
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    
    for (const peakHour of pricingConfig.peakHours) {
      if (currentTimeString >= peakHour.startTime && currentTimeString <= peakHour.endTime) {
        peakMultiplier = peakHour.multiplier;
        break;
      }
    }

    const subtotal = (itemTotal + distanceFee + zoneFee) * peakMultiplier;

    let promoDiscount = 0;
    // Handle promo code if provided
    if (orderData.promoCode) {
      const promo = pricingConfig.promos.find(p => p.name === orderData.promoCode && p.isActive);
      
      if (promo) {
        let qualifies = false;
        switch (promo.type) {
          case 'FIRST_ORDER':
            const customerOrders = await orderRepository.findByCustomerId(customer._id);
            if (customerOrders.length === 0) {
              qualifies = true;
            }
            break;
            
          case 'RESTAURANT':
            if (promo.restaurantId && promo.restaurantId.toString() === restaurant._id.toString()) {
              qualifies = true;
            }
            break;
            
          case 'ZONE':
            if (promo.zone === restaurant.zone) {
              qualifies = true;
            }
            break;
        }
        
        if (qualifies) {
          if (promo.minOrderValue && subtotal < promo.minOrderValue) {
            throw new Error(`Minimum order value of ${promo.minOrderValue} required for this promo code`);
          }
          
          if (promo.discountPercent) {
            const discountAmount = subtotal * (promo.discountPercent / 100);
            promoDiscount = discountAmount;
          } else if (promo.flatAmount) {
            promoDiscount = promo.flatAmount;
          }
        } else {
          throw new Error('Promo code is not applicable for this order');
        }
      } else {
        throw new Error('Invalid promo code');
      }
    }

    const finalTotal = Math.max(0, subtotal - promoDiscount);

    const orderObj = {
      customerId: customer._id,
      restaurantId: restaurant._id,
      items: orderItems,
      distanceKm: parseFloat(distanceKm.toFixed(2)),
      zone: restaurant.zone,
      cost: {
        itemTotal: parseFloat(itemTotal.toFixed(2)),
        distanceFee: parseFloat(distanceFee.toFixed(2)),
        zoneFee: parseFloat(zoneFee.toFixed(2)),
        peakMultiplier: parseFloat(peakMultiplier.toFixed(2)),
        promoDiscount: parseFloat(promoDiscount.toFixed(2)),
        finalTotal: parseFloat(finalTotal.toFixed(2))
      },
      status: 'ORDER_PLACED',
      trackingEvents: [{
        status: 'ORDER_PLACED',
        timestamp: new Date(),
        notes: 'Order has been placed successfully'
      }]
    };

    // Create the order first
    const order = await orderRepository.create(orderObj);
    
    // Automatically assign driver asynchronously
    this.autoAssignDriver(order._id);
    
    return order;
  }

  async getOrderById(id) {
    return await orderRepository.getOrderById(id);
  }

  async getOrdersByCustomer(customerId) {
    return await orderRepository.findByCustomerId(customerId);
  }

  async getOrdersByRestaurant(restaurantId) {
    return await orderRepository.findByRestaurantId(restaurantId);
  }

  async getAllOrders(filters = {}, limit = 100, skip = 0) {
    return await orderRepository.findAllWithFilters(filters, limit, skip);
  }

  async getOrderCount(filters = {}) {
    return await orderRepository.countWithFilters(filters);
  }

  // New methods for order tracking
  async updateOrderStatus(orderId, status, eventData = {}) {
    // Validate status transition
    const validTransitions = {
      'ORDER_PLACED': ['PREPARING', 'CANCELLED'],
      'PREPARING': ['READY_FOR_PICKUP', 'CANCELLED'],
      'READY_FOR_PICKUP': ['OUT_FOR_DELIVERY', 'CANCELLED'],
      'OUT_FOR_DELIVERY': ['DELIVERED', 'CANCELLED'],
      'DELIVERED': [],
      'CANCELLED': []
    };

    const currentOrder = await this.getOrderById(orderId);
    if (!currentOrder) {
      throw new Error('Order not found');
    }

    const currentStatus = currentOrder.status;
    const allowedTransitions = validTransitions[currentStatus] || [];
    
    if (!allowedTransitions.includes(status) && status !== currentStatus) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${status}`);
    }

    return await orderRepository.updateOrderStatus(orderId, status, eventData);
  }

  async assignDriverToOrder(orderId) {
    // Use the enhanced driver assignment algorithm from driver service
    return await driverService.assignOrderToDriver(orderId);
  }

  // Automatic driver assignment with periodic checking
  async autoAssignDriver(orderId) {
    try {
      // Try to assign driver immediately
      await this.attemptDriverAssignment(orderId);
    } catch (error) {
      console.log(`Immediate driver assignment failed for order ${orderId}: ${error.message}`);
      console.log(`Starting periodic driver assignment checks for order ${orderId}`);
      
      // If no driver available, start periodic checking
      this.startPeriodicDriverCheck(orderId);
    }
  }
  
  // Attempt to assign driver immediately
  async attemptDriverAssignment(orderId) {
    console.log(`Attempting immediate driver assignment for order ${orderId}`);
    
    // Use the enhanced driver assignment algorithm
    const result = await driverService.assignOrderToDriver(orderId);
    
    console.log(`Driver ${result.assignedDriver.name} assigned to order ${orderId}`);
    return result;
  }
  
  // Start periodic checking for driver availability
  startPeriodicDriverCheck(orderId) {
    // Check every minute for up to 30 minutes
    let attempts = 0;
    const maxAttempts = 30;
    const interval = 60000; // 1 minute
    
    const intervalId = setInterval(async () => {
      try {
        attempts++;
        console.log(`Checking for available drivers for order ${orderId} (attempt ${attempts}/${maxAttempts})`);
        
        // Try to assign driver
        await this.attemptDriverAssignment(orderId);
        
        // If successful, clear the interval
        clearInterval(intervalId);
        console.log(`Driver successfully assigned to order ${orderId} after ${attempts} attempts`);
      } catch (error) {
        console.log(`Driver assignment attempt ${attempts} failed: ${error.message}`);
        
        // If max attempts reached, stop checking
        if (attempts >= maxAttempts) {
          clearInterval(intervalId);
          console.log(`Max attempts reached for order ${orderId}. Stopping driver assignment checks.`);
          
          // Update order status to indicate no driver available
          try {
            await orderRepository.updateOrderStatus(orderId, 'ORDER_PLACED', {
              notes: 'No drivers available after 30 minutes. Please contact support.'
            });
          } catch (updateError) {
            console.error(`Failed to update order status for ${orderId}:`, updateError);
          }
        }
      }
    }, interval);
    
    console.log(`Started periodic driver assignment checks for order ${orderId}`);
  }
}

module.exports = new OrderService();