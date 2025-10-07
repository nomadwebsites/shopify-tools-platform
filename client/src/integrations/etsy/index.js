import { OnlineStoreMajor } from '@shopify/polaris-icons';
import EtsyHome from './pages/EtsyHome';

const etsyIntegration = {
  id: 'etsy',
  name: 'Etsy Integration',
  description: 'Sync orders and products with Etsy',
  icon: OnlineStoreMajor,
  rootPath: '/etsy',
  enabled: false, // This would be fetched from the API in a real app
  routes: [
    {
      path: '/etsy',
      component: EtsyHome,
      exact: true
    }
  ]
};

export default etsyIntegration;