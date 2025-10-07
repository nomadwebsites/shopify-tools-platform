const express = require('express');
const router = express.Router();
const { verifyWebhook } = require('../middleware/auth');
const { Bundle, Product, InventoryChange } = require('../models');

// Apply webhook verification middleware to all routes
router.use(verifyWebhook);

// Order created webhook
router.post('/orders/create', async (req, res) => {
  try {
    const { shop, topic } = req.shopify;
    const order = req.body;
    
    console.log(`Received ${topic} webhook from ${shop}`);
    
    // Process each line item
    for (const item of order.line_items) {
      // Check if this is a bundle
      const product = await Product.findOne({ shopifyId: item.variant_id, shopDomain: shop });
      if (!product) continue;
      
      const bundle = await Bundle.findOne({ mainProduct: product._id, shopDomain: shop, active: true })
        .populate('components.product');
      
      if (!bundle) continue;
      
      // Update inventory for each component
      for (const component of bundle.components) {
        const quantityToReduce = component.quantity * item.quantity;
        const previousQuantity = component.product.inventoryQuantity;
        const newQuantity = Math.max(0, previousQuantity - quantityToReduce);
        
        // Update component inventory
        component.product.inventoryQuantity = newQuantity;
        await component.product.save();
        
        // Record inventory change
        const inventoryChange = new InventoryChange({
          product: component.product._id,
          bundle: bundle._id,
          orderId: order.id,
          quantityChange: -quantityToReduce,
          previousQuantity,
          newQuantity,
          reason: 'order_created',
          shopDomain: shop
        });
        
        await inventoryChange.save();
      }
    }
    
    res.status(200).send();
  } catch (error) {
    console.error('Error processing order created webhook:', error);
    res.status(500).send();
  }
});

// Order cancelled webhook
router.post('/orders/cancelled', async (req, res) => {
  try {
    const { shop, topic } = req.shopify;
    const order = req.body;
    
    console.log(`Received ${topic} webhook from ${shop}`);
    
    // Process each line item
    for (const item of order.line_items) {
      // Check if this is a bundle
      const product = await Product.findOne({ shopifyId: item.variant_id, shopDomain: shop });
      if (!product) continue;
      
      const bundle = await Bundle.findOne({ mainProduct: product._id, shopDomain: shop, active: true })
        .populate('components.product');
      
      if (!bundle) continue;
      
      // Update inventory for each component
      for (const component of bundle.components) {
        const quantityToAdd = component.quantity * item.quantity;
        const previousQuantity = component.product.inventoryQuantity;
        const newQuantity = previousQuantity + quantityToAdd;
        
        // Update component inventory
        component.product.inventoryQuantity = newQuantity;
        await component.product.save();
        
        // Record inventory change
        const inventoryChange = new InventoryChange({
          product: component.product._id,
          bundle: bundle._id,
          orderId: order.id,
          quantityChange: quantityToAdd,
          previousQuantity,
          newQuantity,
          reason: 'order_cancelled',
          shopDomain: shop
        });
        
        await inventoryChange.save();
      }
    }
    
    res.status(200).send();
  } catch (error) {
    console.error('Error processing order cancelled webhook:', error);
    res.status(500).send();
  }
});

// Inventory levels update webhook
router.post('/inventory_levels/update', async (req, res) => {
  try {
    const { shop, topic } = req.shopify;
    const inventoryLevel = req.body;
    
    console.log(`Received ${topic} webhook from ${shop}`);
    
    // Find the product
    const product = await Product.findOne({ shopifyId: inventoryLevel.inventory_item_id, shopDomain: shop });
    if (!product) {
      return res.status(200).send();
    }
    
    // Update product inventory
    const previousQuantity = product.inventoryQuantity;
    product.inventoryQuantity = inventoryLevel.available;
    await product.save();
    
    // Record inventory change
    const inventoryChange = new InventoryChange({
      product: product._id,
      quantityChange: inventoryLevel.available - previousQuantity,
      previousQuantity,
      newQuantity: inventoryLevel.available,
      reason: 'manual_adjustment',
      shopDomain: shop
    });
    
    await inventoryChange.save();
    
    // Check if this product is a component in any bundles
    const bundles = await Bundle.find({ 'components.product': product._id, shopDomain: shop, active: true })
      .populate('mainProduct')
      .populate('components.product');
    
    // Update bundle inventory
    for (const bundle of bundles) {
      // Calculate available quantity based on component availability
      let availableQuantity = Infinity;
      
      for (const component of bundle.components) {
        const componentAvailable = Math.floor(component.product.inventoryQuantity / component.quantity);
        availableQuantity = Math.min(availableQuantity, componentAvailable);
      }
      
      // Update main product inventory if needed
      if (bundle.mainProduct.inventoryQuantity !== availableQuantity) {
        const previousMainQuantity = bundle.mainProduct.inventoryQuantity;
        
        // Update inventory in database
        bundle.mainProduct.inventoryQuantity = availableQuantity;
        await bundle.mainProduct.save();
        
        // Record inventory change
        const bundleInventoryChange = new InventoryChange({
          product: bundle.mainProduct._id,
          bundle: bundle._id,
          quantityChange: availableQuantity - previousMainQuantity,
          previousQuantity: previousMainQuantity,
          newQuantity: availableQuantity,
          reason: 'bundle_sync',
          shopDomain: shop
        });
        
        await bundleInventoryChange.save();
      }
    }
    
    res.status(200).send();
  } catch (error) {
    console.error('Error processing inventory levels update webhook:', error);
    res.status(500).send();
  }
});

module.exports = router;