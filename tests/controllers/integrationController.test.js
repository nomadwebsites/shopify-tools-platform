const mongoose = require('mongoose');
const { Integration } = require('../../models');
const integrationController = require('../../controllers/integrationController');

// Mock request and response
const mockRequest = (shopify = {}, params = {}, body = {}) => ({
  shopify,
  params,
  body
});

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Integration Controller', () => {
  beforeEach(async () => {
    // Create test integrations
    const integrations = [
      {
        type: 'bundle',
        name: 'Bundle/Kit Manager',
        description: 'Manage product bundles and inventory',
        enabled: true,
        shopDomain: 'test-shop.myshopify.com'
      },
      {
        type: 'etsy',
        name: 'Etsy Integration',
        description: 'Sync orders and products with Etsy',
        enabled: false,
        shopDomain: 'test-shop.myshopify.com'
      }
    ];
    
    await Integration.insertMany(integrations);
  });
  
  describe('getIntegrations', () => {
    it('should return all integrations for a shop', async () => {
      const req = mockRequest({ shop: 'test-shop.myshopify.com' });
      const res = mockResponse();
      
      await integrationController.getIntegrations(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const integrations = res.json.mock.calls[0][0];
      expect(integrations.length).toBe(2);
      expect(integrations[0].type).toBe('bundle');
      expect(integrations[1].type).toBe('etsy');
    });
    
    it('should create default integrations if none exist', async () => {
      // Delete all integrations
      await Integration.deleteMany({});
      
      const req = mockRequest({ shop: 'new-shop.myshopify.com' });
      const res = mockResponse();
      
      await integrationController.getIntegrations(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const integrations = res.json.mock.calls[0][0];
      expect(integrations.length).toBe(3); // bundle, etsy, ebay
      
      // Check if integrations were saved to database
      const savedIntegrations = await Integration.find({ shopDomain: 'new-shop.myshopify.com' });
      expect(savedIntegrations.length).toBe(3);
    });
  });
  
  describe('getIntegration', () => {
    it('should return a specific integration by type', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { type: 'bundle' }
      );
      const res = mockResponse();
      
      await integrationController.getIntegration(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const integration = res.json.mock.calls[0][0];
      expect(integration.type).toBe('bundle');
      expect(integration.name).toBe('Bundle/Kit Manager');
    });
    
    it('should return 404 if integration not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { type: 'nonexistent' }
      );
      const res = mockResponse();
      
      await integrationController.getIntegration(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Integration not found' });
    });
  });
  
  describe('updateIntegration', () => {
    it('should update an integration', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { type: 'bundle' },
        { enabled: false, settings: { locationId: 'gid://shopify/Location/123' } }
      );
      const res = mockResponse();
      
      await integrationController.updateIntegration(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const updatedIntegration = res.json.mock.calls[0][0];
      expect(updatedIntegration.enabled).toBe(false);
      expect(updatedIntegration.settings.locationId).toBe('gid://shopify/Location/123');
      
      // Check if integration was updated in database
      const savedIntegration = await Integration.findOne({
        type: 'bundle',
        shopDomain: 'test-shop.myshopify.com'
      });
      expect(savedIntegration.enabled).toBe(false);
      expect(savedIntegration.settings.locationId).toBe('gid://shopify/Location/123');
    });
    
    it('should return 404 if integration not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { type: 'nonexistent' },
        { enabled: true }
      );
      const res = mockResponse();
      
      await integrationController.updateIntegration(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Integration not found' });
    });
  });
});