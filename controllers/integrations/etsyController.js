const { Integration } = require('../../models');

// Get Etsy integration status
const getEtsyStatus = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if Etsy integration is enabled
    const integration = await Integration.findOne({ type: 'etsy', shopDomain: shop });
    if (!integration) {
      return res.status(404).json({ error: 'Etsy integration not found' });
    }
    
    return res.json({
      enabled: integration.enabled,
      settings: integration.settings,
      connected: Boolean(integration.settings.accessToken)
    });
  } catch (error) {
    console.error('Error getting Etsy status:', error);
    return res.status(500).json({ error: 'Failed to get Etsy status' });
  }
};

// Connect to Etsy (placeholder)
const connectEtsy = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { code } = req.body;
    
    // Check if Etsy integration exists
    const integration = await Integration.findOne({ type: 'etsy', shopDomain: shop });
    if (!integration) {
      return res.status(404).json({ error: 'Etsy integration not found' });
    }
    
    // This would be replaced with actual Etsy OAuth flow
    integration.settings = {
      ...integration.settings,
      accessToken: 'placeholder_token',
      connectedAt: new Date()
    };
    
    await integration.save();
    
    return res.json({
      message: 'Connected to Etsy successfully',
      connected: true
    });
  } catch (error) {
    console.error('Error connecting to Etsy:', error);
    return res.status(500).json({ error: 'Failed to connect to Etsy' });
  }
};

// Disconnect from Etsy (placeholder)
const disconnectEtsy = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if Etsy integration exists
    const integration = await Integration.findOne({ type: 'etsy', shopDomain: shop });
    if (!integration) {
      return res.status(404).json({ error: 'Etsy integration not found' });
    }
    
    // Remove access token
    integration.settings = {
      ...integration.settings,
      accessToken: null,
      connectedAt: null
    };
    
    await integration.save();
    
    return res.json({
      message: 'Disconnected from Etsy successfully',
      connected: false
    });
  } catch (error) {
    console.error('Error disconnecting from Etsy:', error);
    return res.status(500).json({ error: 'Failed to disconnect from Etsy' });
  }
};

// Sync products from Shopify to Etsy (placeholder)
const syncProductsToEtsy = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if Etsy integration is enabled
    const integration = await Integration.findOne({ type: 'etsy', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Etsy integration is not enabled' });
    }
    
    // Check if connected to Etsy
    if (!integration.settings.accessToken) {
      return res.status(403).json({ error: 'Not connected to Etsy' });
    }
    
    // This would be replaced with actual Etsy API calls
    return res.json({
      message: 'Product sync initiated',
      status: 'pending'
    });
  } catch (error) {
    console.error('Error syncing products to Etsy:', error);
    return res.status(500).json({ error: 'Failed to sync products to Etsy' });
  }
};

// Sync orders from Etsy to Shopify (placeholder)
const syncOrdersFromEtsy = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    // Check if Etsy integration is enabled
    const integration = await Integration.findOne({ type: 'etsy', shopDomain: shop });
    if (!integration || !integration.enabled) {
      return res.status(403).json({ error: 'Etsy integration is not enabled' });
    }
    
    // Check if connected to Etsy
    if (!integration.settings.accessToken) {
      return res.status(403).json({ error: 'Not connected to Etsy' });
    }
    
    // This would be replaced with actual Etsy API calls
    return res.json({
      message: 'Order sync initiated',
      status: 'pending'
    });
  } catch (error) {
    console.error('Error syncing orders from Etsy:', error);
    return res.status(500).json({ error: 'Failed to sync orders from Etsy' });
  }
};

module.exports = {
  getEtsyStatus,
  connectEtsy,
  disconnectEtsy,
  syncProductsToEtsy,
  syncOrdersFromEtsy
};