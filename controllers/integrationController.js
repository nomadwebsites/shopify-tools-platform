const { Integration } = require('../models');

// Get all integrations for a shop
const getIntegrations = async (req, res) => {
  try {
    const { shop } = req.shopify;
    
    const integrations = await Integration.find({ shopDomain: shop });
    
    // If no integrations found, create default integrations
    if (integrations.length === 0) {
      const defaultIntegrations = [
        {
          type: 'bundle',
          name: 'Bundle/Kit Manager',
          description: 'Manage product bundles and inventory',
          enabled: false,
          shopDomain: shop
        },
        {
          type: 'etsy',
          name: 'Etsy Integration',
          description: 'Sync orders and products with Etsy',
          enabled: false,
          shopDomain: shop
        },
        {
          type: 'ebay',
          name: 'eBay Integration',
          description: 'Sync orders and products with eBay',
          enabled: false,
          shopDomain: shop
        }
      ];
      
      await Integration.insertMany(defaultIntegrations);
      
      return res.json(defaultIntegrations);
    }
    
    return res.json(integrations);
  } catch (error) {
    console.error('Error getting integrations:', error);
    return res.status(500).json({ error: 'Failed to get integrations' });
  }
};

// Get a specific integration by type
const getIntegration = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { type } = req.params;
    
    const integration = await Integration.findOne({ type, shopDomain: shop });
    
    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }
    
    return res.json(integration);
  } catch (error) {
    console.error('Error getting integration:', error);
    return res.status(500).json({ error: 'Failed to get integration' });
  }
};

// Update an integration
const updateIntegration = async (req, res) => {
  try {
    const { shop } = req.shopify;
    const { type } = req.params;
    const { enabled, settings } = req.body;
    
    const integration = await Integration.findOne({ type, shopDomain: shop });
    
    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }
    
    integration.enabled = enabled !== undefined ? enabled : integration.enabled;
    integration.settings = settings || integration.settings;
    
    await integration.save();
    
    return res.json(integration);
  } catch (error) {
    console.error('Error updating integration:', error);
    return res.status(500).json({ error: 'Failed to update integration' });
  }
};

module.exports = {
  getIntegrations,
  getIntegration,
  updateIntegration
};