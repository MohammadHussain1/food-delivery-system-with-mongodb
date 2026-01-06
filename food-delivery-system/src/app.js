const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config({ silent: true });

const customerRoutes = require('./routes/customer.routes');
const restaurantRoutes = require('./routes/restaurant.routes');
const menuItemRoutes = require('./routes/menuItem.routes');
const orderRoutes = require('./routes/order.routes');
const pricingRoutes = require('./routes/pricing.routes');
const driverRoutes = require('./routes/driver.routes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/customers', customerRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/items', menuItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/drivers', driverRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Food Delivery System is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;