const { shopify } = require('../config/shopify');

// Middleware to verify Shopify requests
const verifyShopifyRequest = async (req, res, next) => {
  try {
    const session = await shopify.validateAuthenticatedSession(req, res);
    req.shopify = {
      session,
      shop: session.shop
    };
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

// Middleware to verify Shopify webhooks
const verifyWebhook = async (req, res, next) => {
  try {
    // Verify the webhook signature
    const hmac = req.headers['x-shopify-hmac-sha256'];
    const topic = req.headers['x-shopify-topic'];
    const shop = req.headers['x-shopify-shop-domain'];
    
    const isValid = await shopify.api.webhooks.validate({
      rawBody: req.rawBody,
      hmac,
      topic,
      shop
    });
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }
    
    req.shopify = {
      shop,
      topic
    };
    
    next();
  } catch (error) {
    console.error('Webhook verification error:', error);
    return res.status(401).json({ error: 'Webhook verification failed' });
  }
};

module.exports = {
  verifyShopifyRequest,
  verifyWebhook
};