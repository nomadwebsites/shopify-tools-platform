const mongoose = require('mongoose');
const { Integration } = require('../../models');

describe('Integration Model', () => {
  it('should create a new integration', async () => {
    const integrationData = {
      type: 'bundle',
      name: 'Bundle/Kit Manager',
      description: 'Manage product bundles and inventory',
      enabled: true,
      settings: {
        locationId: 'gid://shopify/Location/1'
      },
      shopDomain: 'test-shop.myshopify.com'
    };
    
    const integration = new Integration(integrationData);
    const savedIntegration = await integration.save();
    
    expect(savedIntegration._id).toBeDefined();
    expect(savedIntegration.type).toBe(integrationData.type);
    expect(savedIntegration.name).toBe(integrationData.name);
    expect(savedIntegration.description).toBe(integrationData.description);
    expect(savedIntegration.enabled).toBe(integrationData.enabled);
    expect(savedIntegration.settings).toEqual(integrationData.settings);
    expect(savedIntegration.shopDomain).toBe(integrationData.shopDomain);
    expect(savedIntegration.createdAt).toBeDefined();
    expect(savedIntegration.updatedAt).toBeDefined();
  });
  
  it('should require type and shopDomain', async () => {
    const integrationData = {
      name: 'Bundle/Kit Manager',
      description: 'Manage product bundles and inventory',
      enabled: true
    };
    
    const integration = new Integration(integrationData);
    
    await expect(integration.save()).rejects.toThrow();
  });
  
  it('should enforce unique type per shop', async () => {
    const integrationData = {
      type: 'bundle',
      name: 'Bundle/Kit Manager',
      description: 'Manage product bundles and inventory',
      enabled: true,
      shopDomain: 'test-shop.myshopify.com'
    };
    
    // Create first integration
    const integration1 = new Integration(integrationData);
    await integration1.save();
    
    // Try to create second integration with same type for same shop
    const integration2 = new Integration(integrationData);
    
    await expect(integration2.save()).rejects.toThrow();
    
    // Should allow same type for different shop
    const integration3 = new Integration({
      ...integrationData,
      shopDomain: 'another-shop.myshopify.com'
    });
    
    await expect(integration3.save()).resolves.toBeDefined();
  });
  
  it('should update integration settings', async () => {
    const integrationData = {
      type: 'bundle',
      name: 'Bundle/Kit Manager',
      description: 'Manage product bundles and inventory',
      enabled: true,
      settings: {
        locationId: 'gid://shopify/Location/1'
      },
      shopDomain: 'test-shop.myshopify.com'
    };
    
    // Create integration
    const integration = new Integration(integrationData);
    await integration.save();
    
    // Update integration
    integration.enabled = false;
    integration.settings = {
      ...integration.settings,
      syncFrequency: 'daily'
    };
    
    const updatedIntegration = await integration.save();
    
    expect(updatedIntegration.enabled).toBe(false);
    expect(updatedIntegration.settings.locationId).toBe('gid://shopify/Location/1');
    expect(updatedIntegration.settings.syncFrequency).toBe('daily');
  });
});