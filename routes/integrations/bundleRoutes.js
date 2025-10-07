const express = require('express');
const router = express.Router();
const { verifyShopifyRequest } = require('../../middleware/auth');
const bundleController = require('../../controllers/integrations/bundleController');

// Apply auth middleware to all routes
router.use(verifyShopifyRequest);

// Get all bundles
router.get('/bundles', bundleController.getBundles);

// Create a new bundle
router.post('/bundles', bundleController.createBundle);

// Get a single bundle
router.get('/bundles/:id', bundleController.getBundle);

// Update a bundle
router.put('/bundles/:id', bundleController.updateBundle);

// Delete a bundle
router.delete('/bundles/:id', bundleController.deleteBundle);

// Get inventory changes for a bundle
router.get('/bundles/:id/inventory-changes', bundleController.getBundleInventoryChanges);

// Sync all bundles
router.post('/sync', bundleController.syncAllBundles);

module.exports = router;