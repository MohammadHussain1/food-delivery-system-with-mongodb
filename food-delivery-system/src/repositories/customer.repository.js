const BaseRepository = require('./base.repository');
const Customer = require('../models/Customer');

class CustomerRepository extends BaseRepository {
  constructor() {
    super(Customer);
  }

  async findByEmail(email) {
    return await this.model.findOne({ email });
  }
}

module.exports = new CustomerRepository();