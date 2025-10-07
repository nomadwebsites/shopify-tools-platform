const mongoose = require('mongoose');
const { Shop } = require('../../models');

describe('Shop Model', () => {
  it('should create a new shop', async () => {
    const shopData = {
      shopDomain: 'test-shop.myshopify.com',
      accessToken: 'test-token',
      scopes: ['read_products', 'write_products'],
      isActive: true
    };
    
    const shop = new Shop(shopData);
    const savedShop = await shop.save();
    
    expect(savedShop._id).toBeDefined();
    expect(savedShop.shopDomain).toBe(shopData.shopDomain);
    expect(savedShop.accessToken).toBe(shopData.accessToken);
    expect(savedShop.scopes).toEqual(expect.arrayContaining(shopData.scopes));
    expect(savedShop.isActive).toBe(shopData.isActive);
    expect(savedShop.createdAt).toBeDefined();
    expect(savedShop.updatedAt).toBeDefined();
  });
  
  it('should require shopDomain', async () => {
    const shopData = {
      accessToken: 'test-token',
      scopes: ['read_products', 'write_products'],
      isActive: true
    };
    
    const shop = new Shop(shopData);
    
    await expect(shop.save()).rejects.toThrow();
  });
  
  it('should enforce unique shopDomain', async () => {
    const shopData = {
      shopDomain: 'test-shop.myshopify.com',
      accessToken: 'test-token',
      scopes: ['read_products', 'write_products'],
      isActive: true
    };
    
    // Create first shop
    const shop1 = new Shop(shopData);
    await shop1.save();
    
    // Try to create second shop with same domain
    const shop2 = new Shop(shopData);
    
    await expect(shop2.save()).rejects.toThrow();
  });
  
  it('should update shop data', async () => {
    const shopData = {
      shopDomain: 'test-shop.myshopify.com',
      accessToken: 'test-token',
      scopes: ['read_products', 'write_products'],
      isActive: true
    };
    
    // Create shop
    const shop = new Shop(shopData);
    await shop.save();
    
    // Update shop
    shop.accessToken = 'new-token';
    shop.isActive = false;
    const updatedShop = await shop.save();
    
    expect(updatedShop.accessToken).toBe('new-token');
    expect(updatedShop.isActive).toBe(false);
  });
});