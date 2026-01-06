const driverService = require('../services/driver.service');

class DriverController {
  async createDriver(req, res) {
    try {
      const driver = await driverService.createDriver(req.body);
      res.status(201).json(driver);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getDriverById(req, res) {
    try {
      const driver = await driverService.getDriverById(req.params.id);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAllDrivers(req, res) {
    try {
      const drivers = await driverService.getAllDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAvailableDrivers(req, res) {
    try {
      const drivers = await driverService.getAvailableDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateDriverLocation(req, res) {
    try {
      const driver = await driverService.updateDriverLocation(req.params.id, req.body.location);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }
      res.json(driver);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateDriverStatus(req, res) {
    try {
      const driver = await driverService.updateDriverStatus(req.params.id, req.body.isAvailable);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }
      res.json(driver);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async assignOrderToDriver(req, res) {
    try {
      const result = await driverService.assignOrderToDriver(req.params.id);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async completeDelivery(req, res) {
    try {
      const { orderId, rating } = req.body;
      const order = await driverService.completeDelivery(req.params.id, orderId, rating);
      res.json(order);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateDriver(req, res) {
    try {
      const driver = await driverService.updateDriver(req.params.id, req.body);
      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }
      res.json(driver);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async deleteDriver(req, res) {
    try {
      await driverService.deleteDriver(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new DriverController();