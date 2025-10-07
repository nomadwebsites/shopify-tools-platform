# Shopify Tools Platform

A comprehensive platform for Shopify integrations and tools, providing a unified interface for managing various Shopify extensions and third-party integrations.

## Features

- **Modular Architecture**: Easily add new integrations and tools
- **Unified Dashboard**: Manage all your Shopify tools from a single interface
- **Secure Authentication**: Shopify OAuth integration for secure access
- **Extensible Design**: Built to accommodate future integrations

## Available Integrations

### Bundle/Kit Manager
- Link component products to a main product
- Automatic inventory sync when bundles are sold
- Real-time inventory calculations based on component availability
- Order cancellation handling
- Inventory change tracking

### Coming Soon
- **Etsy Integration**
  - Sync orders from Etsy to Shopify
  - Sync products from Shopify to Etsy
  
- **eBay Integration**
  - Sync orders from eBay to Shopify
  - Sync products from Shopify to eBay

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js, Shopify Polaris
- **Database**: MongoDB
- **Authentication**: Shopify OAuth
- **API**: Shopify Admin API

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- MongoDB
- Shopify Partner Account

### Setup

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/shopify-tools-platform.git
   cd shopify-tools-platform
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   SHOPIFY_API_KEY=your_shopify_api_key
   SHOPIFY_API_SECRET=your_shopify_api_secret
   MONGODB_URI=mongodb://localhost:27017/shopify-tools-platform
   PORT=8081
   HOST=https://your-app-domain.com
   ```

4. Start the development server:
   ```
   npm run dev
   ```

5. Install client dependencies and start the client:
   ```
   cd client
   npm install
   npm start
   ```

## Adding New Integrations

The platform is designed to be easily extensible. To add a new integration:

1. Create a new directory in `client/src/integrations/` for your integration
2. Add your integration's components, services, and pages
3. Register your integration in the main navigation
4. Create corresponding backend routes and controllers in the `routes/` and `controllers/` directories
5. Add any necessary models to the `models/` directory

See the developer documentation for more detailed instructions on creating new integrations.

## Documentation

- [Developer Guide](./DEVELOPER.md) - Detailed information for developers
- [Deployment Guide](./DEPLOYMENT.md) - Instructions for deploying the platform
- [API Documentation](./API.md) - API reference for the platform

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request