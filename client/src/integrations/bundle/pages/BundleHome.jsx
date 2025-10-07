import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  Layout,
  Card,
  Button,
  TextContainer,
  Text,
  LegacyStack,
  Banner,
  SkeletonBodyText
} from '@shopify/polaris';

const BundleHome = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBundles: 0,
    activeBundles: 0,
    recentInventoryChanges: 0
  });

  useEffect(() => {
    // Fetch bundle stats from the API
    const fetchStats = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await fetch('/api/integrations/bundle/stats');
        // const data = await response.json();
        
        // For now, we'll just use mock data
        setStats({
          totalBundles: 12,
          activeBundles: 8,
          recentInventoryChanges: 24
        });
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching bundle stats:', error);
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <Page
      title="Bundle/Kit Manager"
      primaryAction={{
        content: 'Create Bundle',
        onAction: () => navigate('/bundle/create')
      }}
      secondaryActions={[
        {
          content: 'View All Bundles',
          onAction: () => navigate('/bundle/list')
        },
        {
          content: 'Sync Inventory',
          onAction: () => {
            // In a real app, this would trigger an API call
            alert('Inventory sync initiated');
          }
        }
      ]}
    >
      <Layout>
        <Layout.Section>
          <Banner
            title="Bundle/Kit Manager"
            status="info"
          >
            <p>
              This tool allows you to create product bundles or kits. When a bundle product is sold,
              the inventory of its component products will be automatically adjusted.
            </p>
          </Banner>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Bundle Statistics
                </Text>
                {isLoading ? (
                  <SkeletonBodyText lines={3} />
                ) : (
                  <LegacyStack vertical>
                    <LegacyStack distribution="equalSpacing">
                      <Text>Total Bundles:</Text>
                      <Text variant="headingLg">{stats.totalBundles}</Text>
                    </LegacyStack>
                    <LegacyStack distribution="equalSpacing">
                      <Text>Active Bundles:</Text>
                      <Text variant="headingLg">{stats.activeBundles}</Text>
                    </LegacyStack>
                    <LegacyStack distribution="equalSpacing">
                      <Text>Recent Inventory Changes:</Text>
                      <Text variant="headingLg">{stats.recentInventoryChanges}</Text>
                    </LegacyStack>
                  </LegacyStack>
                )}
              </TextContainer>
            </Card.Section>
            <Card.Section>
              <Button
                primary
                onClick={() => navigate('/bundle/list')}
              >
                Manage Bundles
              </Button>
            </Card.Section>
          </Card>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Quick Actions
                </Text>
                <Text>
                  Common tasks for managing your product bundles.
                </Text>
              </TextContainer>
            </Card.Section>
            <Card.Section>
              <LegacyStack vertical>
                <Button
                  fullWidth
                  onClick={() => navigate('/bundle/create')}
                >
                  Create New Bundle
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    // In a real app, this would trigger an API call
                    alert('Inventory sync initiated');
                  }}
                >
                  Sync All Bundle Inventory
                </Button>
              </LegacyStack>
            </Card.Section>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
};

export default BundleHome;