const { shopifyApp } = require('@shopify/shopify-app-express');
const { restResources } = require('@shopify/shopify-api/rest/admin/2023-10');
const { LATEST_API_VERSION } = require('@shopify/shopify-api');

const shopify = shopifyApp({
  api: {
    apiKey: process.env.SHOPIFY_API_KEY,
    apiSecretKey: process.env.SHOPIFY_API_SECRET,
    scopes: [
      'read_products',
      'write_products',
      'read_orders',
      'write_orders',
      'read_inventory',
      'write_inventory',
      'read_fulfillments',
      'write_fulfillments'
    ],
    hostName: process.env.HOST.replace(/https?:\/\//, ''),
    apiVersion: LATEST_API_VERSION,
    restResources
  },
  auth: {
    path: '/api/auth',
    callbackPath: '/api/auth/callback',
  },
  webhooks: {
    path: '/api/webhooks',
  },
  sessionStorage: new (require('@shopify/shopify-app-session-storage-memory'))(),
});

module.exports = { shopify };