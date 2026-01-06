const pricingConfigService = require('../services/pricingConfig.service');
const { updatePricingSchema } = require('../validation/pricing.validation');
const { validate } = require('../middleware/validation.middleware');

class PricingController {
  async getPricingConfig(req, res) {
    try {
      const config = await pricingConfigService.getGlobalPricing();
      if (!config) {
        return res.status(404).json({ error: 'Pricing configuration not found' });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updatePricingConfig(req, res) {
    try {
      const config = await pricingConfigService.updateGlobalPricing(req.validatedBody);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async updatePartialPricingConfig(req, res) {
    try {
      const config = await pricingConfigService.updatePartialPricing(req.validatedBody);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new PricingController();