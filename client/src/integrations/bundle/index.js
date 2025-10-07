import { PackageMajor } from '@shopify/polaris-icons';
import BundleHome from './pages/BundleHome';
import BundleList from './pages/BundleList';
import BundleCreate from './pages/BundleCreate';
import BundleEdit from './pages/BundleEdit';
import BundleDetail from './pages/BundleDetail';

const bundleIntegration = {
  id: 'bundle',
  name: 'Bundle/Kit Manager',
  description: 'Manage product bundles and inventory',
  icon: PackageMajor,
  rootPath: '/bundle',
  enabled: true, // This would be fetched from the API in a real app
  routes: [
    {
      path: '/bundle',
      component: BundleHome,
      exact: true
    },
    {
      path: '/bundle/list',
      component: BundleList,
      exact: true
    },
    {
      path: '/bundle/create',
      component: BundleCreate,
      exact: true
    },
    {
      path: '/bundle/edit/:id',
      component: BundleEdit,
      exact: true
    },
    {
      path: '/bundle/detail/:id',
      component: BundleDetail,
      exact: true
    }
  ]
};

export default bundleIntegration;