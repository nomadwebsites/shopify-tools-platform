# Developer Guide

This guide provides detailed information for developers working on the Shopify Tools Platform.

## Project Structure

```
shopify-tools-platform/
├── client/                 # React frontend
│   ├── public/             # Static files
│   ├── src/                # React source code
│   │   ├── components/     # Shared components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── integrations/   # Integration modules
│   │   │   ├── bundle/     # Bundle/Kit integration
│   │   │   ├── etsy/       # Etsy integration
│   │   │   └── ebay/       # eBay integration
│   │   ├── App.jsx         # Main app component
│   │   └── index.jsx       # Entry point
│   ├── package.json        # Frontend dependencies
│   └── vite.config.js      # Vite configuration
├── config/                 # Backend configuration
│   ├── db.js               # Database configuration
│   └── shopify.js          # Shopify API configuration
├── controllers/            # API controllers
│   ├── integrationController.js # Integration management
│   └── integrations/       # Integration-specific controllers
│       ├── bundleController.js  # Bundle management
│       ├── etsyController.js    # Etsy integration
│       └── ebayController.js    # eBay integration
├── middleware/             # Express middleware
│   └── auth.js             # Authentication middleware
├── models/                 # Mongoose models
│   ├── Integration.js      # Integration model
│   ├── Shop.js             # Shop model
│   └── integrations/       # Integration-specific models
│       ├── Bundle.js       # Bundle model
│       ├── Product.js      # Product model
│       └── InventoryChange.js # Inventory change model
├── routes/                 # Express routes
│   ├── integrationRoutes.js # Integration routes
│   └── integrations/       # Integration-specific routes
│       ├── bundleRoutes.js # Bundle routes
│       ├── etsyRoutes.js   # Etsy routes
│       └── ebayRoutes.js   # eBay routes
├── tests/                  # Test files
│   ├── integration/        # Integration tests
│   ├── unit/               # Unit tests
│   └── setup.js            # Test setup
├── .env.example            # Example environment variables
├── .gitignore              # Git ignore file
├── DEPLOYMENT.md           # Deployment guide
├── DEVELOPER.md            # This file
├── jest.config.js          # Jest configuration
├── LICENSE                 # License file
├── package.json            # Backend dependencies
├── README.md               # Project overview
└── server.js               # Express server
```

## Architecture Overview

The Shopify Tools Platform is designed with a modular architecture to support multiple integrations. Each integration is a self-contained module with its own frontend components, backend routes, controllers, and models.

### Core Components

1. **Integration Registry**: Central registry of all available integrations
2. **Unified Dashboard**: Common interface for accessing all integrations
3. **Authentication Layer**: Shared authentication for all integrations
4. **Configuration Management**: Centralized storage of integration settings

### Integration Structure

Each integration should follow this structure:

1. **Frontend**:
   - `client/src/integrations/[integration-name]/components/`: Integration-specific components
   - `client/src/integrations/[integration-name]/pages/`: Integration-specific pages
   - `client/src/integrations/[integration-name]/services/`: Integration-specific API services
   - `client/src/integrations/[integration-name]/index.js`: Integration entry point

2. **Backend**:
   - `controllers/integrations/[integration-name]Controller.js`: Integration-specific controllers
   - `models/integrations/[integration-name]/`: Integration-specific models
   - `routes/integrations/[integration-name]Routes.js`: Integration-specific routes

## Creating a New Integration

### Step 1: Register the Integration

Add your integration to the Integration Registry in `models/Integration.js`:

```javascript
const integrationTypes = [
  'bundle',
  'etsy',
  'ebay',
  'your-integration-name'
];
```

### Step 2: Create Frontend Components

1. Create a directory for your integration:
   ```
   mkdir -p client/src/integrations/your-integration-name/{components,pages,services}
   ```

2. Create an entry point file:
   ```javascript
   // client/src/integrations/your-integration-name/index.js
   import YourIntegrationPage from './pages/YourIntegrationPage';
   
   export default {
     name: 'Your Integration',
     key: 'your-integration-name',
     icon: 'YourIcon',
     description: 'Description of your integration',
     mainPage: YourIntegrationPage,
     routes: [
       {
         path: '/your-integration',
         component: YourIntegrationPage,
         exact: true
       }
     ]
   };
   ```

3. Create your main page component:
   ```javascript
   // client/src/integrations/your-integration-name/pages/YourIntegrationPage.jsx
   import React from 'react';
   
   const YourIntegrationPage = () => {
     return (
       <div>
         <h1>Your Integration</h1>
         {/* Your integration UI */}
       </div>
     );
   };
   
   export default YourIntegrationPage;
   ```

### Step 3: Create Backend Components

1. Create controller:
   ```javascript
   // controllers/integrations/yourIntegrationController.js
   const yourIntegrationController = {
     // Your controller methods
   };
   
   module.exports = yourIntegrationController;
   ```

2. Create routes:
   ```javascript
   // routes/integrations/yourIntegrationRoutes.js
   const express = require('express');
   const router = express.Router();
   const { verifyShopifyRequest } = require('../../middleware/auth');
   const yourIntegrationController = require('../../controllers/integrations/yourIntegrationController');
   
   // Apply auth middleware to all routes
   router.use(verifyShopifyRequest);
   
   // Your routes
   router.get('/', yourIntegrationController.getYourIntegration);
   
   module.exports = router;
   ```

3. Create models (if needed):
   ```javascript
   // models/integrations/your-integration/YourModel.js
   const mongoose = require('mongoose');
   
   const yourModelSchema = new mongoose.Schema({
     // Your schema fields
   }, { timestamps: true });
   
   const YourModel = mongoose.model('YourModel', yourModelSchema);
   
   module.exports = YourModel;
   ```

### Step 4: Register Routes

Add your routes to the main server.js file:

```javascript
// server.js
const yourIntegrationRoutes = require('./routes/integrations/yourIntegrationRoutes');

// ...

// Integration routes
app.use('/api/integrations/your-integration', yourIntegrationRoutes);
```

### Step 5: Register in Navigation

Add your integration to the navigation in `client/src/components/Navigation.jsx`:

```javascript
import yourIntegration from '../integrations/your-integration-name';

// ...

const integrations = [
  bundleIntegration,
  etsyIntegration,
  ebayIntegration,
  yourIntegration
];
```

## Database Schema

### Integration

Stores information about available integrations and their configuration.

```javascript
{
  type: String,           // Integration type (bundle, etsy, ebay, etc.)
  name: String,           // Display name
  description: String,    // Description
  enabled: Boolean,       // Whether the integration is enabled
  settings: Object,       // Integration-specific settings
  shopDomain: String,     // Shopify shop domain
  createdAt: Date,        // When the integration was created
  updatedAt: Date         // When the integration was last updated
}
```

### Shop

Stores information about Shopify shops that have installed the app.

```javascript
{
  shopDomain: String,       // Shopify shop domain
  accessToken: String,      // OAuth access token
  isActive: Boolean,        // Whether the shop is active
  enabledIntegrations: [{   // List of enabled integrations
    type: String,           // Integration type
    settings: Object        // Integration-specific settings
  }],
  createdAt: Date,          // When the shop was created
  updatedAt: Date           // When the shop was last updated
}
```

## Integration-Specific Models

Each integration can define its own models. For example, the Bundle integration defines:

### Product

```javascript
{
  shopifyId: String,        // Shopify variant ID
  title: String,            // Product title
  handle: String,           // Product handle
  description: String,      // Product description
  price: Number,            // Product price
  inventoryQuantity: Number, // Current inventory quantity
  inventoryManagement: String, // Inventory management type
  shopDomain: String,       // Shopify shop domain
  createdAt: Date,          // When the product was created
  updatedAt: Date           // When the product was last updated
}
```

### Bundle

```javascript
{
  mainProduct: ObjectId,    // Reference to the main product
  components: [{
    product: ObjectId,      // Reference to a component product
    quantity: Number        // Quantity of the component required
  }],
  active: Boolean,          // Whether the bundle is active
  shopDomain: String,       // Shopify shop domain
  createdAt: Date,          // When the bundle was created
  updatedAt: Date           // When the bundle was last updated
}
```

### InventoryChange

```javascript
{
  product: ObjectId,        // Reference to the product
  bundle: ObjectId,         // Reference to the bundle
  orderId: String,          // Shopify order ID
  quantityChange: Number,   // Change in quantity (positive or negative)
  previousQuantity: Number, // Quantity before the change
  newQuantity: Number,      // Quantity after the change
  reason: String,           // Reason for the change
  shopDomain: String,       // Shopify shop domain
  createdAt: Date           // When the change occurred
}
```

## API Endpoints

### Core Endpoints

#### GET /api/integrations

Get all available integrations for the shop.

**Response:**
```json
[
  {
    "type": "bundle",
    "name": "Bundle/Kit Manager",
    "description": "Manage product bundles and inventory",
    "enabled": true,
    "settings": {}
  },
  {
    "type": "etsy",
    "name": "Etsy Integration",
    "description": "Sync orders and products with Etsy",
    "enabled": false,
    "settings": {}
  }
]
```

#### GET /api/integrations/:type

Get a specific integration by type.

**Response:**
```json
{
  "type": "bundle",
  "name": "Bundle/Kit Manager",
  "description": "Manage product bundles and inventory",
  "enabled": true,
  "settings": {}
}
```

#### PUT /api/integrations/:type

Update an integration's settings.

**Request:**
```json
{
  "enabled": true,
  "settings": {
    "syncInterval": 30
  }
}
```

**Response:**
```json
{
  "type": "bundle",
  "name": "Bundle/Kit Manager",
  "description": "Manage product bundles and inventory",
  "enabled": true,
  "settings": {
    "syncInterval": 30
  }
}
```

### Integration-Specific Endpoints

Each integration defines its own endpoints. For example, the Bundle integration defines:

#### GET /api/integrations/bundle/bundles

Get all bundles for the shop.

#### POST /api/integrations/bundle/bundles

Create a new bundle.

#### GET /api/integrations/bundle/bundles/:id

Get a single bundle by ID.

#### PUT /api/integrations/bundle/bundles/:id

Update an existing bundle.

#### DELETE /api/integrations/bundle/bundles/:id

Delete a bundle.

## Authentication

The app uses Shopify OAuth for authentication. The authentication flow is handled by the `@shopify/shopify-app-express` package.

## Testing

The app uses Jest for testing. Tests are organized into unit tests and integration tests.

### Unit Tests

Unit tests test individual components in isolation. They are located in the `tests/unit` directory.

### Integration Tests

Integration tests test the interaction between components. They are located in the `tests/integration` directory.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Development Workflow

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/shopify-tools-platform.git
   cd shopify-tools-platform
   ```

2. **Install dependencies**:
   ```bash
   npm install
   cd client
   npm install
   cd ..
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Start the client**:
   ```bash
   cd client
   npm start
   ```

6. **Make changes and run tests**:
   ```bash
   npm test
   ```

7. **Commit your changes**:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push
   ```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Check if MongoDB is running
   - Verify the connection string in `.env`

2. **Shopify API Error**:
   - Verify the API key and secret in `.env`
   - Check if the app is installed in the shop

3. **Webhook Verification Error**:
   - Ensure the webhook URL is correct
   - Verify the API secret in `.env`

### Debugging

1. **Server Logs**:
   - Check the server logs for errors
   - Use `console.log` for debugging

2. **Client Logs**:
   - Check the browser console for errors
   - Use React DevTools for debugging

3. **Database Inspection**:
   - Use MongoDB Compass to inspect the database
   - Check if documents are created correctly