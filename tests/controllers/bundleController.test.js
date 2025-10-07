const mongoose = require('mongoose');
const { Bundle, Product, Integration } = require('../../models');
const bundleController = require('../../controllers/integrations/bundleController');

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

describe('Bundle Controller', () => {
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
  
  describe('getBundles', () => {
    it('should return all bundles for a shop', async () => {
      const req = mockRequest({ shop: 'test-shop.myshopify.com' });
      const res = mockResponse();
      
      await bundleController.getBundles(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const bundles = res.json.mock.calls[0][0];
      expect(bundles.length).toBe(1);
      expect(bundles[0].mainProduct._id.toString()).toBe(mainProduct._id.toString());
    });
    
    it('should return 403 if bundle integration is not enabled', async () => {
      // Disable bundle integration
      await Integration.findOneAndUpdate(
        { type: 'bundle', shopDomain: 'test-shop.myshopify.com' },
        { enabled: false }
      );
      
      const req = mockRequest({ shop: 'test-shop.myshopify.com' });
      const res = mockResponse();
      
      await bundleController.getBundles(req, res);
      
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Bundle integration is not enabled' });
    });
  });
  
  describe('getBundle', () => {
    it('should return a specific bundle', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: bundle._id.toString() }
      );
      const res = mockResponse();
      
      await bundleController.getBundle(req, res);
      
      expect(res.json).toHaveBeenCalled();
      const returnedBundle = res.json.mock.calls[0][0];
      expect(returnedBundle._id.toString()).toBe(bundle._id.toString());
      expect(returnedBundle.mainProduct._id.toString()).toBe(mainProduct._id.toString());
    });
    
    it('should return 404 if bundle not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: new mongoose.Types.ObjectId().toString() }
      );
      const res = mockResponse();
      
      await bundleController.getBundle(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Bundle not found' });
    });
  });
  
  describe('createBundle', () => {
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
      
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        {},
        {
          mainProductId: newMainProduct.shopifyId,
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 2
            }
          ]
        }
      );
      const res = mockResponse();
      
      await bundleController.createBundle(req, res);
      
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();
      
      const createdBundle = res.json.mock.calls[0][0];
      expect(createdBundle.mainProduct._id.toString()).toBe(newMainProduct._id.toString());
      expect(createdBundle.components.length).toBe(1);
      expect(createdBundle.components[0].quantity).toBe(2);
      
      // Check if bundle was saved to database
      const savedBundle = await Bundle.findById(createdBundle._id);
      expect(savedBundle).toBeDefined();
    });
    
    it('should return 404 if main product not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        {},
        {
          mainProductId: 'nonexistent',
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 1
            }
          ]
        }
      );
      const res = mockResponse();
      
      await bundleController.createBundle(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Main product not found' });
    });
  });
  
  describe('updateBundle', () => {
    it('should update a bundle', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: bundle._id.toString() },
        {
          components: [
            {
              productId: componentProduct1.shopifyId,
              quantity: 3
            }
          ],
          active: false
        }
      );
      const res = mockResponse();
      
      await bundleController.updateBundle(req, res);
      
      expect(res.json).toHaveBeenCalled();
      
      // Check if bundle was updated in database
      const updatedBundle = await Bundle.findById(bundle._id).populate('components.product');
      expect(updatedBundle.components.length).toBe(1);
      expect(updatedBundle.components[0].quantity).toBe(3);
      expect(updatedBundle.active).toBe(false);
    });
    
    it('should return 404 if bundle not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: new mongoose.Types.ObjectId().toString() },
        { active: false }
      );
      const res = mockResponse();
      
      await bundleController.updateBundle(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Bundle not found' });
    });
  });
  
  describe('deleteBundle', () => {
    it('should delete a bundle', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: bundle._id.toString() }
      );
      const res = mockResponse();
      
      await bundleController.deleteBundle(req, res);
      
      expect(res.json).toHaveBeenCalledWith({ message: 'Bundle deleted successfully' });
      
      // Check if bundle was deleted from database
      const deletedBundle = await Bundle.findById(bundle._id);
      expect(deletedBundle).toBeNull();
    });
    
    it('should return 404 if bundle not found', async () => {
      const req = mockRequest(
        { shop: 'test-shop.myshopify.com' },
        { id: new mongoose.Types.ObjectId().toString() }
      );
      const res = mockResponse();
      
      await bundleController.deleteBundle(req, res);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Bundle not found' });
    });
  });
});