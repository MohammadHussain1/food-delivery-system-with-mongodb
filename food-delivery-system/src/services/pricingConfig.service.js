const pricingConfigRepository = require('../repositories/pricingConfig.repository');

class PricingConfigService {
  async getGlobalPricing() {
    return await pricingConfigRepository.getGlobalPricing();
  }

  async updateGlobalPricing(pricingData) {
    return await pricingConfigRepository.updateGlobalPricing(pricingData);
  }

  async updatePartialPricing(partialData) {
    const existingConfig = await this.getGlobalPricing();
    
    if (!existingConfig) {
      return await pricingConfigRepository.updateGlobalPricing(partialData);
    }
    
    const updatedConfig = { ...existingConfig.toObject(), ...partialData };
    
    delete updatedConfig._id;
    
    return await pricingConfigRepository.updateGlobalPricing(updatedConfig);
  }
}

module.exports = new PricingConfigService();