const express = require('express');
const router = express.Router();
const { verifyShopifyRequest } = require('../middleware/auth');
const integrationController = require('../controllers/integrationController');

// Apply auth middleware to all routes
router.use(verifyShopifyRequest);

// Get all integrations
router.get('/', integrationController.getIntegrations);

// Get a specific integration
router.get('/:type', integrationController.getIntegration);

// Update an integration
router.put('/:type', integrationController.updateIntegration);

module.exports = router;