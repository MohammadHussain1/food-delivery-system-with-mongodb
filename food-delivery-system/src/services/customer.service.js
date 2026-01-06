const customerRepository = require('../repositories/customer.repository');

class CustomerService {
  async createCustomer(customerData) {
    const existingCustomer = await customerRepository.findByEmail(customerData.email);
    if (existingCustomer) {
      throw new Error('Customer with this email already exists');
    }
    
    return await customerRepository.create(customerData);
  }

  async getCustomerById(id) {
    return await customerRepository.findById(id);
  }

  async getAllCustomers(filters = {}, limit = 100, skip = 0) {
    return await customerRepository.findAllWithFilters(filters, limit, skip);
  }

  async getCustomerCount(filters = {}) {
    return await customerRepository.countWithFilters(filters);
  }

  async updateCustomer(id, customerData) {
    return await customerRepository.updateById(id, customerData);
  }

  async deleteCustomer(id) {
    return await customerRepository.deleteById(id);
  }
}

module.exports = new CustomerService();