import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  Layout,
  Card,
  TextContainer,
  Text,
  Button,
  LegacyStack,
  Badge
} from '@shopify/polaris';

const Dashboard = ({ integrations }) => {
  const navigate = useNavigate();
  
  return (
    <Page title="Shopify Tools Platform">
      <Layout>
        <Layout.Section>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Welcome to Shopify Tools Platform
                </Text>
                <Text>
                  This platform provides various tools and integrations to enhance your Shopify store.
                  Select an integration below to get started.
                </Text>
              </TextContainer>
            </Card.Section>
          </Card>
        </Layout.Section>
        
        <Layout.Section>
          <Text variant="headingMd" as="h2">
            Available Integrations
          </Text>
        </Layout.Section>
        
        {integrations.map(integration => (
          <Layout.Section key={integration.id} oneThird>
            <Card>
              <Card.Section>
                <LegacyStack vertical>
                  <LegacyStack>
                    <LegacyStack.Item fill>
                      <Text variant="headingMd" as="h3">
                        {integration.name}
                      </Text>
                    </LegacyStack.Item>
                    <Badge status={integration.enabled ? 'success' : 'info'}>
                      {integration.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </LegacyStack>
                  <Text>
                    {integration.description}
                  </Text>
                </LegacyStack>
              </Card.Section>
              <Card.Section>
                <Button
                  primary
                  onClick={() => navigate(integration.rootPath)}
                >
                  {integration.enabled ? 'Manage' : 'Setup'}
                </Button>
              </Card.Section>
            </Card>
          </Layout.Section>
        ))}
      </Layout>
    </Page>
  );
};

export default Dashboard;