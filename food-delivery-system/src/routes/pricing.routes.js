const express = require('express');
const pricingController = require('../controllers/pricing.controller');
const { updatePricingSchema } = require('../validation/pricing.validation');
const { validate } = require('../middleware/validation.middleware');

const router = express.Router();

router.get('/', pricingController.getPricingConfig);
router.put('/', validate(updatePricingSchema), pricingController.updatePricingConfig);
router.patch('/', validate(updatePricingSchema), pricingController.updatePartialPricingConfig);

module.exports = router;