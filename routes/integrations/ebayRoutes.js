const express = require('express');
const router = express.Router();
const { verifyShopifyRequest } = require('../../middleware/auth');
const ebayController = require('../../controllers/integrations/ebayController');

// Apply auth middleware to all routes
router.use(verifyShopifyRequest);

// Get eBay integration status
router.get('/status', ebayController.getEbayStatus);

// Connect to eBay
router.post('/connect', ebayController.connectEbay);

// Disconnect from eBay
router.post('/disconnect', ebayController.disconnectEbay);

// Sync products from Shopify to eBay
router.post('/sync/products', ebayController.syncProductsToEbay);

// Sync orders from eBay to Shopify
router.post('/sync/orders', ebayController.syncOrdersFromEbay);

module.exports = router;