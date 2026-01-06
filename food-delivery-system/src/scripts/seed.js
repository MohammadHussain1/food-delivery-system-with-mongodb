const mongoose = require('mongoose');
require('dotenv').config({ silent: true });

const PricingConfig = require('../models/PricingConfig');
const Customer = require('../models/Customer');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Driver = require('../models/Driver');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodDeliveryDB';

let initialPricingConfig = {
  _id: 'GLOBAL_PRICING',
  distanceSlabs: [
    { minKm: 0, maxKm: 2, fee: 20 },
    { minKm: 2, maxKm: 5, fee: 30 },
    { minKm: 5, maxKm: 10, fee: 40 }
  ],
  zoneFees: {
    'Urban': 25,
    'Suburban': 40,
    'Remote': 60
  },
  peakHours: [
    { startTime: '12:00', endTime: '14:00', multiplier: 1.3 },
    { startTime: '19:00', endTime: '22:00', multiplier: 1.5 }
  ],
  promos: [
    { name: 'First Order 20%', type: 'FIRST_ORDER', discountPercent: 20 },
    { name: 'Urban Discount', type: 'ZONE', zone: 'Urban', flatAmount: 30 }
    // Restaurant promo will be added after restaurants are created
  ]
};

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await PricingConfig.deleteMany({});
    await Customer.deleteMany({});
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});
    await Driver.deleteMany({});
    console.log('Cleared existing data');

    // Create sample customers
    const customers = [
      {
        name: 'Raj Patel',
        email: 'raj.patel@example.com',
        phone: '+919876543210',
        location: { lat: 19.0760, lng: 72.8777 } // Mumbai coordinates
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@example.com',
        phone: '+919876543211',
        location: { lat: 28.6139, lng: 77.2090 } // Delhi coordinates
      }
    ];

    const createdCustomers = await Customer.insertMany(customers);
    console.log(`Created ${createdCustomers.length} customers`);

    // Create sample restaurants with Indian cuisine
    const restaurants = [
      {
        name: 'Spice Garden',
        location: { lat: 19.0760, lng: 72.8777 }, // Mumbai
        zone: 'Urban'
      },
      {
        name: 'Tandoori Nights',
        location: { lat: 28.6139, lng: 77.2090 }, // Delhi
        zone: 'Urban'
      }
    ];

    const createdRestaurants = await Restaurant.insertMany(restaurants);
    console.log(`Created ${createdRestaurants.length} restaurants`);

    // Update pricing config with restaurant promo now that we have restaurant IDs
    const restaurantPromo = {
      name: 'Restaurant Promo 10%',
      type: 'RESTAURANT',
      restaurantId: createdRestaurants[0]._id, // Assign the first restaurant's ID
      discountPercent: 10
    };
    
    initialPricingConfig.promos.push(restaurantPromo);

    // Create pricing config
    const pricingConfig = new PricingConfig(initialPricingConfig);
    await pricingConfig.save();
    console.log('Created pricing configuration');

    // Create sample menu items with Indian cuisine
    const menuItems = [
      {
        restaurantId: createdRestaurants[0]._id,
        name: 'Paneer Tikka Masala',
        price: 249.99,
        isAvailable: true
      },
      {
        restaurantId: createdRestaurants[0]._id,
        name: 'Chicken Biryani',
        price: 299.99,
        isAvailable: true
      },
      {
        restaurantId: createdRestaurants[0]._id,
        name: 'Garlic Naan',
        price: 49.99,
        isAvailable: true
      },
      {
        restaurantId: createdRestaurants[1]._id,
        name: 'Butter Chicken',
        price: 279.99,
        isAvailable: true
      },
      {
        restaurantId: createdRestaurants[1]._id,
        name: 'Dal Makhani',
        price: 199.99,
        isAvailable: true
      },
      {
        restaurantId: createdRestaurants[1]._id,
        name: 'Gulab Jamun',
        price: 99.99,
        isAvailable: true
      }
    ];

    const createdMenuItems = await MenuItem.insertMany(menuItems);
    console.log(`Created ${createdMenuItems.length} menu items`);

    // Create sample drivers
    const drivers = [
      {
        name: 'Amit Kumar',
        email: 'amit.kumar@delivery.com',
        phone: '+919876543212',
        vehicleType: 'SCOOTER',
        licensePlate: 'MH12AB1234',
        location: { lat: 19.0760, lng: 72.8777 }, // Mumbai
        isAvailable: true,
        rating: 4.8
      },
      {
        name: 'Suresh Singh',
        email: 'suresh.singh@delivery.com',
        phone: '+919876543213',
        vehicleType: 'BICYCLE',
        licensePlate: '',
        location: { lat: 28.6139, lng: 77.2090 }, // Delhi
        isAvailable: true,
        rating: 4.9
      }
    ];

    const createdDrivers = await Driver.insertMany(drivers);
    console.log(`Created ${createdDrivers.length} drivers`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;