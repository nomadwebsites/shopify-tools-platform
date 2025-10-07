const express = require('express');
const router = express.Router();
const { verifyShopifyRequest } = require('../../middleware/auth');
const etsyController = require('../../controllers/integrations/etsyController');

// Apply auth middleware to all routes
router.use(verifyShopifyRequest);

// Get Etsy integration status
router.get('/status', etsyController.getEtsyStatus);

// Connect to Etsy
router.post('/connect', etsyController.connectEtsy);

// Disconnect from Etsy
router.post('/disconnect', etsyController.disconnectEtsy);

// Sync products from Shopify to Etsy
router.post('/sync/products', etsyController.syncProductsToEtsy);

// Sync orders from Etsy to Shopify
router.post('/sync/orders', etsyController.syncOrdersFromEtsy);

module.exports = router;