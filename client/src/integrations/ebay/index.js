import { GlobeMajor } from '@shopify/polaris-icons';
import EbayHome from './pages/EbayHome';

const ebayIntegration = {
  id: 'ebay',
  name: 'eBay Integration',
  description: 'Sync orders and products with eBay',
  icon: GlobeMajor,
  rootPath: '/ebay',
  enabled: false, // This would be fetched from the API in a real app
  routes: [
    {
      path: '/ebay',
      component: EbayHome,
      exact: true
    }
  ]
};

export default ebayIntegration;