# Deployment Guide

This guide provides instructions for deploying the Shopify Tools Platform to various environments.

## Prerequisites

Before deploying, ensure you have:

- A Shopify Partner account
- A Shopify app created in the Partner Dashboard
- A MongoDB database (production instance)
- A server or hosting platform for the application

## Environment Variables

The following environment variables are required for deployment:

```
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SHOPIFY_SCOPES=write_products,write_orders,read_inventory,write_inventory
HOST=https://your-app-domain.com
MONGODB_URI=mongodb://your-mongodb-connection-string
PORT=8081
NODE_ENV=production
```

Optional environment variables for additional integrations:

```
# Etsy Integration
ETSY_API_KEY=your_etsy_api_key
ETSY_API_SECRET=your_etsy_api_secret
ETSY_CALLBACK_URL=https://your-app-domain.com/api/integrations/etsy/callback

# eBay Integration
EBAY_APP_ID=your_ebay_app_id
EBAY_CERT_ID=your_ebay_cert_id
EBAY_DEV_ID=your_ebay_dev_id
EBAY_CALLBACK_URL=https://your-app-domain.com/api/integrations/ebay/callback
```

## Deployment Options

### Docker Deployment

The easiest way to deploy the Shopify Tools Platform is using Docker and Docker Compose.

1. Clone the repository on your server:
   ```bash
   git clone https://github.com/yourusername/shopify-tools-platform.git
   cd shopify-tools-platform
   ```

2. Create a `.env` file with your environment variables.

3. Build and start the Docker containers:
   ```bash
   docker-compose up -d
   ```

4. The application will be available at `http://your-server-ip:8081`.

### Manual Deployment

If you prefer to deploy without Docker:

1. Clone the repository on your server:
   ```bash
   git clone https://github.com/yourusername/shopify-tools-platform.git
   cd shopify-tools-platform
   ```

2. Install dependencies:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

3. Build the frontend:
   ```bash
   cd client && npm run build && cd ..
   ```

4. Create a `.env` file with your environment variables.

5. Start the server:
   ```bash
   NODE_ENV=production npm start
   ```

### Deployment to Heroku

1. Create a new Heroku app:
   ```bash
   heroku create your-app-name
   ```

2. Add MongoDB add-on:
   ```bash
   heroku addons:create mongodb:your-plan
   ```

3. Set environment variables:
   ```bash
   heroku config:set SHOPIFY_API_KEY=your_shopify_api_key
   heroku config:set SHOPIFY_API_SECRET=your_shopify_api_secret
   heroku config:set SHOPIFY_SCOPES=write_products,write_orders,read_inventory,write_inventory
   heroku config:set HOST=https://your-app-name.herokuapp.com
   heroku config:set NODE_ENV=production
   ```

4. Deploy to Heroku:
   ```bash
   git push heroku main
   ```

### Deployment to AWS

1. Create an EC2 instance with Ubuntu.

2. Install Node.js, npm, and MongoDB:
   ```bash
   curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo apt-get install -y mongodb
   ```

3. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/shopify-tools-platform.git
   cd shopify-tools-platform
   ```

4. Install dependencies:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

5. Build the frontend:
   ```bash
   cd client && npm run build && cd ..
   ```

6. Create a `.env` file with your environment variables.

7. Install PM2 for process management:
   ```bash
   sudo npm install -g pm2
   ```

8. Start the application with PM2:
   ```bash
   pm2 start server.js --name "shopify-tools"
   ```

9. Configure PM2 to start on boot:
   ```bash
   pm2 startup
   pm2 save
   ```

## Shopify App Setup

After deploying your application, you need to configure it in the Shopify Partner Dashboard:

1. Go to your Shopify Partner Dashboard.
2. Navigate to Apps > Your App.
3. Under App Setup, set the App URL to your deployed application URL.
4. Set the Allowed redirection URL(s) to:
   ```
   https://your-app-domain.com/auth/callback
   ```
5. Save your changes.

## SSL Configuration

For production, your application must use HTTPS. If you're not using a platform that provides SSL (like Heroku), you'll need to configure it:

### Using Nginx as a Reverse Proxy with SSL

1. Install Nginx:
   ```bash
   sudo apt-get install nginx
   ```

2. Install Certbot for Let's Encrypt SSL:
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   ```

3. Configure Nginx:
   ```bash
   sudo nano /etc/nginx/sites-available/shopify-tools
   ```

4. Add the following configuration:
   ```
   server {
       listen 80;
       server_name your-app-domain.com;
       
       location / {
           proxy_pass http://localhost:8081;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. Enable the site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/shopify-tools /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

6. Obtain SSL certificate:
   ```bash
   sudo certbot --nginx -d your-app-domain.com
   ```

7. Follow the prompts to configure HTTPS.

## Monitoring and Maintenance

### Monitoring with PM2

If you're using PM2, you can monitor your application:

```bash
pm2 monit
```

### Logs

View application logs:

```bash
# If using PM2
pm2 logs shopify-tools

# If using Docker
docker-compose logs -f
```

### Database Backups

Set up regular MongoDB backups:

```bash
# Create a backup
mongodump --uri="mongodb://your-mongodb-connection-string" --out=/path/to/backup/directory

# Restore from backup
mongorestore --uri="mongodb://your-mongodb-connection-string" /path/to/backup/directory
```

## Updating the Application

To update the application:

1. Pull the latest changes:
   ```bash
   git pull origin main
   ```

2. Install any new dependencies:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

3. Build the frontend:
   ```bash
   cd client && npm run build && cd ..
   ```

4. Restart the application:
   ```bash
   # If using PM2
   pm2 restart shopify-tools
   
   # If using Docker
   docker-compose down
   docker-compose up -d
   ```

## Troubleshooting

### Common Issues

1. **Connection to MongoDB fails**:
   - Check if MongoDB is running
   - Verify the connection string in your `.env` file
   - Ensure network connectivity between your app and MongoDB

2. **Shopify authentication fails**:
   - Verify your Shopify API key and secret
   - Check that your app's URL and redirect URLs are correctly set in the Shopify Partner Dashboard
   - Ensure your app is using HTTPS

3. **Application crashes on startup**:
   - Check the logs for error messages
   - Verify all required environment variables are set
   - Ensure all dependencies are installed

### Getting Help

If you encounter issues not covered in this guide, please:

1. Check the project's GitHub issues
2. Consult the Shopify API documentation
3. Reach out to the project maintainers