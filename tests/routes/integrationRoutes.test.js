const request = require('supertest');
const express = require('express');
const { Integration } = require('../../models');
const integrationRoutes = require('../../routes/integrationRoutes');

// Mock auth middleware
jest.mock('../../middleware/auth', () => ({
  verifyShopifyRequest: (req, res, next) => {
    req.shopify = { shop: 'test-shop.myshopify.com' };
    next();
  }
}));

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/integrations', integrationRoutes);

describe('Integration Routes', () => {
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
  
  describe('GET /api/integrations', () => {
    it('should return all integrations for a shop', async () => {
      const response = await request(app).get('/api/integrations');
      
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      expect(response.body[0].type).toBe('bundle');
      expect(response.body[1].type).toBe('etsy');
    });
  });
  
  describe('GET /api/integrations/:type', () => {
    it('should return a specific integration by type', async () => {
      const response = await request(app).get('/api/integrations/bundle');
      
      expect(response.status).toBe(200);
      expect(response.body.type).toBe('bundle');
      expect(response.body.name).toBe('Bundle/Kit Manager');
    });
    
    it('should return 404 if integration not found', async () => {
      const response = await request(app).get('/api/integrations/nonexistent');
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Integration not found');
    });
  });
  
  describe('PUT /api/integrations/:type', () => {
    it('should update an integration', async () => {
      const response = await request(app)
        .put('/api/integrations/bundle')
        .send({
          enabled: false,
          settings: { locationId: 'gid://shopify/Location/123' }
        });
      
      expect(response.status).toBe(200);
      expect(response.body.enabled).toBe(false);
      expect(response.body.settings.locationId).toBe('gid://shopify/Location/123');
      
      // Check if integration was updated in database
      const updatedIntegration = await Integration.findOne({
        type: 'bundle',
        shopDomain: 'test-shop.myshopify.com'
      });
      
      expect(updatedIntegration.enabled).toBe(false);
      expect(updatedIntegration.settings.locationId).toBe('gid://shopify/Location/123');
    });
    
    it('should return 404 if integration not found', async () => {
      const response = await request(app)
        .put('/api/integrations/nonexistent')
        .send({ enabled: true });
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Integration not found');
    });
  });
});