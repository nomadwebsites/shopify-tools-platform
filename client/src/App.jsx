import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Frame, Loading } from '@shopify/polaris';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';

// Import integrations
import bundleIntegration from './integrations/bundle';
import etsyIntegration from './integrations/etsy';
import ebayIntegration from './integrations/ebay';

// Combine all integrations
const integrations = [
  bundleIntegration,
  etsyIntegration,
  ebayIntegration
];

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [availableIntegrations, setAvailableIntegrations] = useState([]);

  useEffect(() => {
    // Fetch available integrations from the API
    const fetchIntegrations = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await fetch('/api/integrations');
        // const data = await response.json();
        
        // For now, we'll just use the static integrations
        setAvailableIntegrations(integrations);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching integrations:', error);
        setIsLoading(false);
      }
    };

    fetchIntegrations();
  }, []);

  if (isLoading) {
    return (
      <Frame>
        <Loading />
      </Frame>
    );
  }

  return (
    <Frame navigation={<Navigation integrations={availableIntegrations} />}>
      <Routes>
        <Route path="/" element={<Dashboard integrations={availableIntegrations} />} />
        
        {/* Generate routes for each integration */}
        {integrations.map(integration => (
          integration.routes.map(route => (
            <Route
              key={route.path}
              path={route.path}
              element={<route.component />}
              exact={route.exact}
            />
          ))
        ))}
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Frame>
  );
};

export default App;