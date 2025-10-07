import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Navigation as PolarisNavigation } from '@shopify/polaris';
import { HomeMinor, SettingsMinor } from '@shopify/polaris-icons';

const Navigation = ({ integrations }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Create navigation items for each integration
  const integrationItems = integrations.map(integration => ({
    label: integration.name,
    icon: integration.icon,
    url: integration.rootPath,
    selected: location.pathname.startsWith(integration.rootPath),
    onClick: () => navigate(integration.rootPath)
  }));
  
  return (
    <PolarisNavigation location={location.pathname}>
      <PolarisNavigation.Section
        items={[
          {
            label: 'Home',
            icon: HomeMinor,
            url: '/',
            selected: location.pathname === '/',
            onClick: () => navigate('/')
          },
          ...integrationItems
        ]}
      />
      <PolarisNavigation.Section
        title="Settings"
        items={[
          {
            label: 'Settings',
            icon: SettingsMinor,
            url: '/settings',
            selected: location.pathname === '/settings',
            onClick: () => navigate('/settings')
          }
        ]}
      />
    </PolarisNavigation>
  );
};

export default Navigation;