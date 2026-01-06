const customerService = require('../services/customer.service');
const { createCustomerSchema, updateCustomerSchema } = require('../validation/customer.validation');
const { validate } = require('../middleware/validation.middleware');

class CustomerController {
  async createCustomer(req, res) {
    try {
      const customer = await customerService.createCustomer(req.validatedBody);
      res.status(201).json(customer);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getCustomerById(req, res) {
    try {
      const customer = await customerService.getCustomerById(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: 'Customer not found' });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAllCustomers(req, res) {
    try {
      const page = parseInt(req.validatedQuery?.page) || 1;
      const limit = parseInt(req.validatedQuery?.limit) || 20;
      const skip = (page - 1) * limit;
      const search = req.validatedQuery?.search || '';
      
      const filters = {};
      
      if (search) {
        filters.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } }
        ];
      }
      
      const customers = await customerService.getAllCustomers(filters, limit, skip);
      const total = await customerService.getCustomerCount(filters);
      
      res.json({
        customers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateCustomer(req, res) {
    try {
      const customer = await customerService.updateCustomer(req.params.id, req.validatedBody);
      if (!customer) {
        return res.status(404).json({ error: 'Customer not found' });
      }
      res.json(customer);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async deleteCustomer(req, res) {
    try {
      const customer = await customerService.deleteCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: 'Customer not found' });
      }
      res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new CustomerController();