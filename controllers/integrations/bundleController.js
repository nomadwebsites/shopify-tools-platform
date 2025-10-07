const { Bundle, Product, InventoryChange, Integration } = require('../../models');
const { shopify } = require('../../config/shopify');

// Get all bundles for a shop
const getBundles = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundles = await Bundle.find({ shopDomain: shop })
      .populate('mainProduct')
      .populate('components.product');
    
    return res.json(bundles);
  } catch (error) {
    console.error('Error getting bundles:', error);
    return res.status(500).json({ error: 'Failed to get bundles' });
  }
};

// Create a new bundle
const createBundle = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { mainProductId, components } = req.body;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    // Get the main product
    const mainProduct = await Product.findOne({ shopifyId: mainProductId, shopDomain: shop });
    if (!mainProduct) {
      return res.status(404).json({ error: 'Main product not found' });
    }
    
    // Validate components
    if (!components || !Array.isArray(components) || components.length === 0) {
      return res.status(400).json({ error: 'Components are required' });
    }
    
    // Get component products
    const componentProducts = [];
    for (const component of components) {
      const product = await Product.findOne({ shopifyId: component.productId, shopDomain: shop });
      if (!product) {
        return res.status(404).json({ error: `Component product ${component.productId} not found` });
      }
      
      componentProducts.push({
        product: product._id,
        quantity: component.quantity
      });
    }
    
    // Create the bundle
    const bundle = new Bundle({
      mainProduct: mainProduct._id,
      components: componentProducts,
      shopDomain: shop
    });
    
    await bundle.save();
    
    // Populate the bundle
    await bundle.populate('mainProduct');
    await bundle.populate('components.product');
    
    return res.status(201).json(bundle);
  } catch (error) {
    console.error('Error creating bundle:', error);
    return res.status(500).json({ error: 'Failed to create bundle' });
  }
};

// Get a single bundle
const getBundle = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { id } = req.params;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundle = await Bundle.findOne({ _id: id, shopDomain: shop })
      .populate('mainProduct')
      .populate('components.product');
    
    if (!bundle) {
      return res.status(404).json({ error: 'Bundle not found' });
    }
    
    return res.json(bundle);
  } catch (error) {
    console.error('Error getting bundle:', error);
    return res.status(500).json({ error: 'Failed to get bundle' });
  }
};

// Update a bundle
const updateBundle = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { id } = req.params;
    const { components, active } = req.body;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundle = await Bundle.findOne({ _id: id, shopDomain: shop });
    
    if (!bundle) {
      return res.status(404).json({ error: 'Bundle not found' });
    }
    
    // Update components if provided
    if (components && Array.isArray(components) && components.length > 0) {
      // Get component products
      const componentProducts = [];
      for (const component of components) {
        const product = await Product.findOne({ shopifyId: component.productId, shopDomain: shop });
        if (!product) {
          return res.status(404).json({ error: `Component product ${component.productId} not found` });
        }
        
        componentProducts.push({
          product: product._id,
          quantity: component.quantity
        });
      }
      
      bundle.components = componentProducts;
    }
    
    // Update active status if provided
    if (active !== undefined) {
      bundle.active = active;
    }
    
    await bundle.save();
    
    // Populate the bundle
    await bundle.populate('mainProduct');
    await bundle.populate('components.product');
    
    return res.json(bundle);
  } catch (error) {
    console.error('Error updating bundle:', error);
    return res.status(500).json({ error: 'Failed to update bundle' });
  }
};

// Delete a bundle
const deleteBundle = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { id } = req.params;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundle = await Bundle.findOne({ _id: id, shopDomain: shop });
    
    if (!bundle) {
      return res.status(404).json({ error: 'Bundle not found' });
    }
    
    await bundle.remove();
    
    return res.json({ message: 'Bundle deleted successfully' });
  } catch (error) {
    console.error('Error deleting bundle:', error);
    return res.status(500).json({ error: 'Failed to delete bundle' });
  }
};

// Get inventory changes for a bundle
const getBundleInventoryChanges = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { id } = req.params;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundle = await Bundle.findOne({ _id: id, shopDomain: shop });
    
    if (!bundle) {
      return res.status(404).json({ error: 'Bundle not found' });
    }
    
    const inventoryChanges = await InventoryChange.find({ bundle: bundle._id, shopDomain: shop })
      .populate('product')
      .sort({ createdAt: -1 });
    
    return res.json(inventoryChanges);
  } catch (error) {
    console.error('Error getting bundle inventory changes:', error);
    return res.status(500).json({ error: 'Failed to get bundle inventory changes' });
  }
};

// Sync all bundles
const syncAllBundles = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if bundle integration is enabled
    const integration = await Integration.findOne({ type: 'bundle', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Bundle integration is not enabled' });
    }
    
    const bundles = await Bundle.find({ shopDomain: shop, active: true })
      .populate('mainProduct')
      .populate('components.product');
    
    const results = [];
    
    for (const bundle of bundles) {
      // Calculate available quantity based on component availability
      let availableQuantity = Infinity;
      
      for (const component of bundle.components) {
        const componentAvailable = Math.floor(component.product.inventoryQuantity / component.quantity);
        availableQuantity = Math.min(availableQuantity, componentAvailable);
      }
      
      // Update main product inventory if needed
      if (bundle.mainProduct.inventoryQuantity !== availableQuantity) {
        const previousQuantity = bundle.mainProduct.inventoryQuantity;
        
        // Update inventory in Shopify
        const session = await shopify.session.getOfflineId(shop);
        await shopify.api.rest.InventoryLevel.set({
          session,
          inventory_item_id: bundle.mainProduct.shopifyId,
          location_id: integration.settings.locationId || 'gid://shopify/Location/1',
          available: availableQuantity
        });
        
        // Update inventory in database
        bundle.mainProduct.inventoryQuantity = availableQuantity;
        await bundle.mainProduct.save();
        
        // Record inventory change
        const inventoryChange = new InventoryChange({
          product: bundle.mainProduct._id,
          bundle: bundle._id,
          quantityChange: availableQuantity - previousQuantity,
          previousQuantity,
          newQuantity: availableQuantity,
          reason: 'bundle_sync',
          shopDomain: shop
        });
        
        await inventoryChange.save();
        
        results.push({
          bundle: {
            id: bundle._id,
            mainProduct: bundle.mainProduct.title
          },
          previousQuantity,
          newQuantity: availableQuantity
        });
      }
    }
    
    return res.json({
      message: `Synced ${results.length} bundles`,
      results
    });
  } catch (error) {
    console.error('Error syncing bundles:', error);
    return res.status(500).json({ error: 'Failed to sync bundles' });
  }
};

module.exports = {
  getBundles,
  createBundle,
  getBundle,
  updateBundle,
  deleteBundle,
  getBundleInventoryChanges,
  syncAllBundles
};