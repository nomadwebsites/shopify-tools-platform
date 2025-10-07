const mongoose = require('mongoose');
const { Bundle, Product } = require('../../models');

describe('Bundle Model', () => {
  let mainProduct;
  let componentProduct1;
  let componentProduct2;
  
  beforeEach(async () => {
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
  });
  
  it('should create a new bundle', async () => {
    const bundleData = {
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
    };
    
    const bundle = new Bundle(bundleData);
    const savedBundle = await bundle.save();
    
    expect(savedBundle._id).toBeDefined();
    expect(savedBundle.mainProduct.toString()).toBe(mainProduct._id.toString());
    expect(savedBundle.components.length).toBe(2);
    expect(savedBundle.components[0].product.toString()).toBe(componentProduct1._id.toString());
    expect(savedBundle.components[0].quantity).toBe(1);
    expect(savedBundle.components[1].product.toString()).toBe(componentProduct2._id.toString());
    expect(savedBundle.components[1].quantity).toBe(2);
    expect(savedBundle.active).toBe(true);
    expect(savedBundle.shopDomain).toBe('test-shop.myshopify.com');
    expect(savedBundle.createdAt).toBeDefined();
    expect(savedBundle.updatedAt).toBeDefined();
  });
  
  it('should require mainProduct and shopDomain', async () => {
    const bundleData = {
      components: [
        {
          product: componentProduct1._id,
          quantity: 1
        }
      ],
      active: true
    };
    
    const bundle = new Bundle(bundleData);
    
    await expect(bundle.save()).rejects.toThrow();
  });
  
  it('should enforce unique mainProduct per shop', async () => {
    const bundleData = {
      mainProduct: mainProduct._id,
      components: [
        {
          product: componentProduct1._id,
          quantity: 1
        }
      ],
      active: true,
      shopDomain: 'test-shop.myshopify.com'
    };
    
    // Create first bundle
    const bundle1 = new Bundle(bundleData);
    await bundle1.save();
    
    // Try to create second bundle with same mainProduct for same shop
    const bundle2 = new Bundle(bundleData);
    
    await expect(bundle2.save()).rejects.toThrow();
    
    // Should allow same mainProduct for different shop
    const bundle3 = new Bundle({
      ...bundleData,
      shopDomain: 'another-shop.myshopify.com'
    });
    
    await expect(bundle3.save()).resolves.toBeDefined();
  });
  
  it('should update bundle components', async () => {
    const bundleData = {
      mainProduct: mainProduct._id,
      components: [
        {
          product: componentProduct1._id,
          quantity: 1
        }
      ],
      active: true,
      shopDomain: 'test-shop.myshopify.com'
    };
    
    // Create bundle
    const bundle = new Bundle(bundleData);
    await bundle.save();
    
    // Update bundle
    bundle.components = [
      {
        product: componentProduct1._id,
        quantity: 2
      },
      {
        product: componentProduct2._id,
        quantity: 1
      }
    ];
    bundle.active = false;
    
    const updatedBundle = await bundle.save();
    
    expect(updatedBundle.components.length).toBe(2);
    expect(updatedBundle.components[0].quantity).toBe(2);
    expect(updatedBundle.active).toBe(false);
  });
});