const BaseRepository = require('./base.repository');
const PricingConfig = require('../models/PricingConfig');

class PricingConfigRepository extends BaseRepository {
  constructor() {
    super(PricingConfig);
  }

  async getGlobalPricing() {
    return await this.model.findById('GLOBAL_PRICING');
  }

  async updateGlobalPricing(data) {
    return await this.model.findByIdAndUpdate('GLOBAL_PRICING', data, { 
      new: true, 
      upsert: true,
      runValidators: true
    });
  }
}

module.exports = new PricingConfigRepository();