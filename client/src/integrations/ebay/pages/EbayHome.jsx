import React, { useState } from 'react';
import {
  Page,
  Layout,
  Card,
  Button,
  TextContainer,
  Text,
  Banner,
  LegacyStack,
  EmptyState
} from '@shopify/polaris';

const EbayHome = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  const handleConnect = () => {
    // In a real app, this would redirect to eBay OAuth flow
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    // In a real app, this would call an API to disconnect from eBay
    setIsConnected(false);
  };

  const handleEnable = () => {
    // In a real app, this would call an API to enable the integration
    setIsEnabled(true);
  };

  const handleDisable = () => {
    // In a real app, this would call an API to disable the integration
    setIsEnabled(false);
  };

  return (
    <Page
      title="eBay Integration"
      primaryAction={
        isEnabled ? {
          content: 'Disable Integration',
          onAction: handleDisable
        } : {
          content: 'Enable Integration',
          onAction: handleEnable,
          disabled: !isConnected
        }
      }
    >
      <Layout>
        <Layout.Section>
          <Banner
            title="eBay Integration"
            status="info"
          >
            <p>
              This integration allows you to sync products and orders between your Shopify store and eBay.
              Connect your eBay account to get started.
            </p>
          </Banner>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Connection Status
                </Text>
              </TextContainer>
            </Card.Section>
            <Card.Section>
              {isConnected ? (
                <LegacyStack vertical>
                  <Banner status="success" title="Connected to eBay">
                    <p>Your Shopify store is connected to your eBay account.</p>
                  </Banner>
                  <Button onClick={handleDisconnect} destructive>
                    Disconnect from eBay
                  </Button>
                </LegacyStack>
              ) : (
                <LegacyStack vertical>
                  <Banner status="warning" title="Not Connected">
                    <p>Your Shopify store is not connected to eBay. Connect your account to enable syncing.</p>
                  </Banner>
                  <Button primary onClick={handleConnect}>
                    Connect to eBay
                  </Button>
                </LegacyStack>
              )}
            </Card.Section>
          </Card>
        </Layout.Section>

        {isConnected && (
          <>
            <Layout.Section>
              <Card>
                <Card.Section>
                  <TextContainer>
                    <Text variant="headingMd" as="h2">
                      Integration Status
                    </Text>
                  </TextContainer>
                </Card.Section>
                <Card.Section>
                  {isEnabled ? (
                    <Banner status="success" title="Integration Enabled">
                      <p>The eBay integration is currently enabled. Products and orders will be synced automatically.</p>
                    </Banner>
                  ) : (
                    <Banner status="warning" title="Integration Disabled">
                      <p>The eBay integration is currently disabled. Enable it to start syncing products and orders.</p>
                    </Banner>
                  )}
                </Card.Section>
              </Card>
            </Layout.Section>

            {isEnabled && (
              <>
                <Layout.Section oneHalf>
                  <Card>
                    <Card.Section>
                      <TextContainer>
                        <Text variant="headingMd" as="h2">
                          Product Sync
                        </Text>
                        <Text>
                          Sync your Shopify products to your eBay store.
                        </Text>
                      </TextContainer>
                    </Card.Section>
                    <Card.Section>
                      <Button primary fullWidth>
                        Sync Products to eBay
                      </Button>
                    </Card.Section>
                  </Card>
                </Layout.Section>

                <Layout.Section oneHalf>
                  <Card>
                    <Card.Section>
                      <TextContainer>
                        <Text variant="headingMd" as="h2">
                          Order Sync
                        </Text>
                        <Text>
                          Import orders from your eBay store to Shopify.
                        </Text>
                      </TextContainer>
                    </Card.Section>
                    <Card.Section>
                      <Button primary fullWidth>
                        Import Orders from eBay
                      </Button>
                    </Card.Section>
                  </Card>
                </Layout.Section>
              </>
            )}
          </>
        )}

        {!isConnected && (
          <Layout.Section>
            <Card>
              <Card.Section>
                <EmptyState
                  heading="Connect your eBay account"
                  action={{
                    content: 'Connect to eBay',
                    onAction: handleConnect
                  }}
                  image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                  <p>
                    Connect your eBay account to start syncing products and orders between Shopify and eBay.
                  </p>
                </EmptyState>
              </Card.Section>
            </Card>
          </Layout.Section>
        )}
      </Layout>
    </Page>
  );
};

export default EbayHome;