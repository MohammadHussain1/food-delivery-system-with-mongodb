# Food Delivery System

## Overview
The Food Delivery System is a RESTful API service designed to handle all aspects of a food delivery platform. It follows a layered architecture pattern with clear separation of concerns between controllers, services, repositories, and models. The system includes advanced features like dynamic pricing based on distance, zones, peak hours, and promotional discounts.

## Features

- **Customer Management**: Create, read, update, delete, and search customers
- **Restaurant Management**: Manage restaurant profiles with location and zone information
- **Menu Management**: Create and manage restaurant menu items
- **Order Processing**: Complete order lifecycle with real-time pricing calculations
- **Advanced Pricing Engine**: Dynamic pricing based on:
  - Distance slabs
  - Delivery zones
  - Peak hour multipliers
  - Promotional discounts
- **Driver Management**: Complete driver lifecycle management
- **Search & Filtering**: Comprehensive search and filtering capabilities across all entities
- **Data Validation**: Request validation using Joi for all API endpoints
- **Pagination**: Paginated responses for large datasets
- **MongoDB Integration**: Full CRUD operations with MongoDB

## Technology Stack

- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database for data storage
- **Mongoose**: MongoDB object modeling tool
- **Joi**: Data validation library
- **Dotenv**: Environment variable management
- **Cors**: Cross-Origin Resource Sharing middleware
- **Helmet**: Security headers middleware
- **Morgan**: HTTP request logger middleware

## Project Structure

```
src/
├── config/
├── controllers/
├── middleware/
├── models/
├── repositories/
├── routes/
├── scripts/
├── services/
├── utils/
├── validation/
└── app.js
```

## API Endpoints

### Customers
- `POST /api/customers` - Create a new customer
- `GET /api/customers` - Get all customers with pagination and search
- `GET /api/customers/:id` - Get a specific customer by ID
- `PUT /api/customers/:id` - Update a customer
- `DELETE /api/customers/:id` - Delete a customer

### Restaurants
- `POST /api/restaurants` - Create a new restaurant
- `GET /api/restaurants` - Get all restaurants with pagination and filtering
- `GET /api/restaurants/:id` - Get a specific restaurant by ID
- `PUT /api/restaurants/:id` - Update a restaurant
- `DELETE /api/restaurants/:id` - Delete a restaurant

### Menu Items
- `POST /api/items` - Create a new menu item
- `GET /api/items` - Get all menu items with pagination and search
- `GET /api/items/:id` - Get a specific menu item by ID
- `PUT /api/items/:id` - Update a menu item
- `DELETE /api/items/:id` - Delete a menu item

### Orders
- `POST /api/orders` - Create a new order
- `GET /api/orders` - Get all orders with filtering and pagination
- `GET /api/orders/:id` - Get a specific order by ID
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/eta` - Set estimated delivery time

### Pricing
- `GET /api/pricing/config` - Get current pricing configuration
- `PUT /api/pricing/config` - Update pricing configuration

### Drivers
- `POST /api/drivers` - Create a new driver
- `GET /api/drivers` - Get all drivers
- `GET /api/drivers/available` - Get available drivers
- `GET /api/drivers/:id` - Get a specific driver by ID
- `PUT /api/drivers/:id` - Update a driver
- `DELETE /api/drivers/:id` - Delete a driver
- `PUT /api/drivers/:id/location` - Update driver location
- `PUT /api/drivers/:id/status` - Update driver status
- `POST /api/drivers/:id/assign` - Assign order to driver
- `POST /api/drivers/:id/complete` - Complete delivery

## Data Models

### Customer
```javascript
{
  name: String,
  email: String,
  phone: String,
  location: {
    lat: Number,
    lng: Number
  }
}
```

### Restaurant
```javascript
{
  name: String,
  location: {
    lat: Number,
    lng: Number
  },
  zone: String // Urban, Suburban, Remote
}
```

### Menu Item
```javascript
{
  restaurantId: ObjectId,
  name: String,
  price: Number
}
```

### Order
```javascript
{
  customerId: ObjectId,
  restaurantId: ObjectId,
  items: [{
    itemId: ObjectId,
    qty: Number,
    price: Number
  }],
  distanceKm: Number,
  zone: String,
  cost: {
    itemTotal: Number,
    distanceFee: Number,
    zoneFee: Number,
    peakMultiplier: Number,
    promoDiscount: Number,
    finalTotal: Number
  },
  status: String, // ORDER_PLACED, PREPARING, READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
  trackingEvents: [{
    status: String,
    timestamp: Date,
    location: {
      lat: Number,
      lng: Number
    },
    notes: String
  }],
  driverId: ObjectId,
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date
}
```

### Driver
```javascript
{
  name: String,
  email: String,
  phone: String,
  vehicleType: String, // BICYCLE, SCOOTER, CAR, MOTORBIKE
  licensePlate: String,
  location: {
    lat: Number,
    lng: Number
  },
  isAvailable: Boolean,
  rating: Number,
  totalDeliveries: Number
}
```

### Pricing Configuration
```javascript
{
  distanceSlabs: [{
    minKm: Number,
    maxKm: Number,
    fee: Number
  }],
  zoneFees: Map,
  peakHours: [{
    startTime: String,
    endTime: String,
    multiplier: Number
  }],
  promos: [{
    name: String,
    type: String, // FIRST_ORDER, RESTAURANT, ZONE
    restaurantId: ObjectId,
    zone: String,
    discountPercent: Number,
    flatAmount: Number,
    minOrderValue: Number
  }]
}
```

## Pricing Engine

The pricing engine calculates order costs dynamically based on multiple factors:

1. **Item Total**: Sum of all menu item prices × quantities
2. **Distance Fee**: Based on distance slabs defined in pricing configuration
3. **Zone Fee**: Fixed fee based on restaurant's delivery zone
4. **Peak Hour Multiplier**: Applied during busy periods to increase costs
5. **Promo Discounts**: Applied based on promo code validity and eligibility

### Distance Slabs
Configurable distance-based fees:
- 0-2km: ₹20
- 2-5km: ₹30
- 5-10km: ₹40

### Zones
Three delivery zones with different fees:
- Urban: ₹25
- Suburban: ₹40
- Remote: ₹60

### Peak Hours
Increased pricing during busy periods:
- 12:00-14:00: 1.3× multiplier
- 19:00-22:00: 1.5× multiplier

### Promotions
Different types of promotions:
- First Order: Percentage discount for new customers
- Restaurant: Percentage discount for specific restaurants
- Zone: Flat amount discount for specific zones