require('dotenv').config();
const express = require('express');
const path = require('path');
const { resolve } = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const { shopify } = require('./config/shopify');
const { connectDB } = require('./config/db');

// Import routes
const integrationRoutes = require('./routes/integrationRoutes');

// Import integration-specific routes
const bundleRoutes = require('./routes/integrations/bundleRoutes');
const etsyRoutes = require('./routes/integrations/etsyRoutes');
const ebayRoutes = require('./routes/integrations/ebayRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 8081;
const HOST = process.env.HOST || 'http://localhost:8081';

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Shopify middleware
app.use(shopify.cspHeaders());
app.use(shopify.validateAuthenticatedSession());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'client/build')));

// API routes
app.use('/api/integrations', integrationRoutes);

// Integration-specific routes
app.use('/api/integrations/bundle', bundleRoutes);
app.use('/api/integrations/etsy', etsyRoutes);
app.use('/api/integrations/ebay', ebayRoutes);
app.use('/api/webhooks', webhookRoutes);

// Shopify auth routes
app.use(shopify.auth.begin());
app.use(shopify.auth.callback());
app.use(shopify.redirectToShopifyOrAppRoot());

// Register webhooks
app.use(shopify.processWebhooks({ webhookHandlers: {
  ORDERS_CREATE: {
    deliveryMethod: shopify.DeliveryMethod.Http,
    callbackUrl: '/api/webhooks/orders/create',
  },
  ORDERS_CANCELLED: {
    deliveryMethod: shopify.DeliveryMethod.Http,
    callbackUrl: '/api/webhooks/orders/cancelled',
  },
  INVENTORY_LEVELS_UPDATE: {
    deliveryMethod: shopify.DeliveryMethod.Http,
    callbackUrl: '/api/webhooks/inventory_levels/update',
  }
}}));

// The "catchall" handler: for any request that doesn't match one above, send back the index.html file.
app.get('*', (req, res) => {
  const htmlPath = path.join(__dirname, 'client/build/index.html');
  res.sendFile(htmlPath);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on ${HOST}`);
});

module.exports = app;