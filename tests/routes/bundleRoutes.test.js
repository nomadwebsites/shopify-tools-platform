const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { Bundle, Product, Integration } = require('../../models');
const bundleRoutes = require('../../routes/integrations/bundleRoutes');

// Mock auth middleware
jest.mock('../../middleware/auth', () => ({
  verifyShopifyRequest: (req, res, next) => {
    req.shopify = { shop: 'test-shop.myshopify.com' };
    next();
  }
}));

// Mock Shopify API
jest.mock('../../config/shopify', () => ({
  shopify: {
    session: {
      getOfflineId: jest.fn().mockResolvedValue('test-session')
    },
    api: {
      rest: {
        InventoryLevel: {
          set: jest.fn().mockResolvedValue({})
        }
      }
    }
  }
}));

// Create express app for testing
const app = express();
app.use(express.json());
app.use('/api/integrations/bundle', bundleRoutes);

describe('Bundle Routes', () => {
  let mainProduct;
  let componentProduct1;
  let componentProduct2;
  let bundle;
  
  beforeEach(async () => {
    // Create integration
    const integration = new Integration({
      type: 'bundle',
      name: 'Bundle/Kit Manager',
      description: 'Manage product bundles and inventory',
      enabled: true,
      settings: {
        locationId: 'gid://shopify/Location/1'
      },
      shopDomain: 'test-shop.myshopify.com'
    });
    
    await integration.save();
    
    // Create test products
    mainProduct = new Product({
      shopifyId: 'gid://shopify/Product/1',
      title: 'Test Bundle',
      handle: 'test-bundle',
      price: 49.99,
      inventoryQuantity: 10,
      shopDomain: 'test-shop.myshopify.com'
    });
    
    componentProduct1 = new Product({
      shopifyId: 'gid://shopify/Product/2',
      title: 'Component 1',
      handle: 'component-1',
      price: 19.99,
      inventoryQuantity: 20,
      shopDomain: 'test-shop.myshopify.com'
    });
    
    componentProduct2 = new Product({
      shopifyId: 'gid://shopify/Product/3',
      title: 'Component 2',
      handle: 'component-2',
      price: 29.99,
      inventoryQuantity: 15,
      shopDomain: 'test-shop.myshopify.com'
    });
    
    await mainProduct.save();
    await componentProduct1.save();
    await componentProduct2.save();
    
    // Create test bundle
    bundle = new Bundle({
      mainProduct: mainProduct._id,
      components: [
        {
          product: componentProduct1._id,
          quantity: 1
        },
        {
          product: componentProduct2._id,
          quantity: 2
        }
      ],
      active: true,
      shopDomain: 'test-shop.myshopify.com'
    });
    
    await bundle.save();
  });
  
  describe('GET /api/integrations/bundle/bundles', () => {
    it('should return all bundles for a shop', async () => {
      const response = await request(app).get('/api/integrations/bundle/bundles');
      
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].mainProduct._id.toString()).toBe(mainProduct._id.toString());
    });
    
    it('should return 403 if bundle integration is not enabled', async () => {
      // Disable bundle integration
      await Integration.findOneAndUpdate(
        { type: 'bundle', shopDomain: 'test-shop.myshopify.com' },
        { enabled: false }
      );
      
      const response = await request(app).get('/api/integrations/bundle/bundles');
      
      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Bundle integration is not enabled');
    });
  });
  
  describe('GET /api/integrations/bundle/bundles/:id', () => {
    it('should return a specific bundle', async () => {
      const response = await request(app).get(`/api/integrations/bundle/bundles/${bundle._id}`);
      
      expect(response.status).toBe(200);
      expect(response.body._id.toString()).toBe(bundle._id.toString());
      expect(response.body.mainProduct._id.toString()).toBe(mainProduct._id.toString());
    });
    
    it('should return 404 if bundle not found', async () => {
      const response = await request(app).get(`/api/integrations/bundle/bundles/${new mongoose.Types.ObjectId()}`);
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Bundle not found');
    });
  });
  
  describe('POST /api/integrations/bundle/bundles', () => {
    it('should create a new bundle', async () => {
      const newMainProduct = new Product({
        shopifyId: 'gid://shopify/Product/4',
        title: 'New Bundle',
        handle: 'new-bundle',
        price: 59.99,
        inventoryQuantity: 5,
        shopDomain: 'test-shop.myshopify.com'
      });
      
      await newMainProduct.save();
      
      const response = await request(app)
        .post('/api/integrations/bundle/bundles')
        .send({
          mainProductId: newMainProduct.shopifyId,
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 2
            }
          ]
        });
      
      expect(response.status).toBe(201);
      expect(response.body.mainProduct._id.toString()).toBe(newMainProduct._id.toString());
      expect(response.body.components.length).toBe(1);
      expect(response.body.components[0].quantity).toBe(2);
      
      // Check if bundle was saved to database
      const savedBundle = await Bundle.findById(response.body._id);
      expect(savedBundle).toBeDefined();
    });
    
    it('should return 404 if main product not found', async () => {
      const response = await request(app)
        .post('/api/integrations/bundle/bundles')
        .send({
          mainProductId: 'nonexistent',
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 1
            }
          ]
        });
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Main product not found');
    });
  });
  
  describe('PUT /api/integrations/bundle/bundles/:id', () => {
    it('should update a bundle', async () => {
      const response = await request(app)
        .put(`/api/integrations/bundle/bundles/${bundle._id}`)
        .send({
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 3
            }
          ],
          active: false
        });
      
      expect(response.status).toBe(200);
      
      // Check if bundle was updated in database
      const updatedBundle = await Bundle.findById(bundle._id).populate('components.product');
      expect(updatedBundle.components.length).toBe(1);
      expect(updatedBundle.components[0].quantity).toBe(3);
      expect(updatedBundle.active).toBe(false);
    });
    
    it('should return 404 if bundle not found', async () => {
      const response = await request(app)
        .put(`/api/integrations/bundle/bundles/${new mongoose.Types.ObjectId()}`)
        .send({ active: false });
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Bundle not found');
    });
  });
  
  describe('DELETE /api/integrations/bundle/bundles/:id', () => {
    it('should delete a bundle', async () => {
      const response = await request(app).delete(`/api/integrations/bundle/bundles/${bundle._id}`);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Bundle deleted successfully');
      
      // Check if bundle was deleted from database
      const deletedBundle = await Bundle.findById(bundle._id);
      expect(deletedBundle).toBeNull();
    });
    
    it('should return 404 if bundle not found', async () => {
      const response = await request(app).delete(`/api/integrations/bundle/bundles/${new mongoose.Types.ObjectId()}`);
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Bundle not found');
    });
  });
});