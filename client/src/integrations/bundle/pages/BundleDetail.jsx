import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Page,
  Layout,
  Card,
  TextContainer,
  Text,
  Badge,
  Button,
  LegacyStack,
  DataTable,
  Tabs,
  SkeletonBodyText,
  Banner
} from '@shopify/polaris';

const BundleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [bundle, setBundle] = useState(null);
  const [inventoryChanges, setInventoryChanges] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0);

  useEffect(() => {
    // Fetch bundle details from the API
    const fetchBundle = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await fetch(`/api/integrations/bundle/bundles/${id}`);
        // const data = await response.json();
        
        // For now, we'll just use mock data
        const mockBundle = {
          id,
          mainProduct: {
            title: 'Summer Essentials Bundle',
            shopifyId: '123456789',
            inventoryQuantity: 10,
            price: 49.99
          },
          components: [
            { 
              product: { 
                title: 'Sunscreen', 
                shopifyId: '111222333',
                inventoryQuantity: 25,
                price: 15.99
              }, 
              quantity: 1 
            },
            { 
              product: { 
                title: 'Beach Towel',
                shopifyId: '444555666',
                inventoryQuantity: 18,
                price: 24.99
              }, 
              quantity: 1 
            },
            { 
              product: { 
                title: 'Sunglasses',
                shopifyId: '777888999',
                inventoryQuantity: 12,
                price: 19.99
              }, 
              quantity: 1 
            }
          ],
          active: true,
          createdAt: '2023-05-15T10:30:00Z',
          updatedAt: '2023-06-01T14:45:00Z'
        };
        
        setBundle(mockBundle);
        
        // Fetch inventory changes
        // In a real app, this would be an API call
        // const changesResponse = await fetch(`/api/integrations/bundle/bundles/${id}/inventory-changes`);
        // const changesData = await changesResponse.json();
        
        // For now, we'll just use mock data
        const mockInventoryChanges = [
          {
            id: '1',
            product: { title: 'Sunscreen' },
            quantityChange: -2,
            previousQuantity: 27,
            newQuantity: 25,
            reason: 'order_created',
            orderId: '1001',
            createdAt: '2023-05-20T09:15:00Z'
          },
          {
            id: '2',
            product: { title: 'Beach Towel' },
            quantityChange: -2,
            previousQuantity: 20,
            newQuantity: 18,
            reason: 'order_created',
            orderId: '1001',
            createdAt: '2023-05-20T09:15:00Z'
          },
          {
            id: '3',
            product: { title: 'Sunglasses' },
            quantityChange: -2,
            previousQuantity: 14,
            newQuantity: 12,
            reason: 'order_created',
            orderId: '1001',
            createdAt: '2023-05-20T09:15:00Z'
          },
          {
            id: '4',
            product: { title: 'Summer Essentials Bundle' },
            quantityChange: 2,
            previousQuantity: 8,
            newQuantity: 10,
            reason: 'bundle_sync',
            createdAt: '2023-06-01T14:45:00Z'
          }
        ];
        
        setInventoryChanges(mockInventoryChanges);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching bundle details:', error);
        setIsLoading(false);
      }
    };

    fetchBundle();
  }, [id]);

  const handleTabChange = useCallback(
    (selectedTabIndex) => setSelectedTab(selectedTabIndex),
    [],
  );

  const handleEditBundle = useCallback(
    () => navigate(`/bundle/edit/${id}`),
    [navigate, id],
  );

  const handleDeleteBundle = useCallback(
    async () => {
      // In a real app, this would be an API call
      // await fetch(`/api/integrations/bundle/bundles/${id}`, { method: 'DELETE' });
      
      // Navigate back to the bundle list
      navigate('/bundle/list');
    },
    [navigate, id],
  );

  const handleToggleActive = useCallback(
    async () => {
      // In a real app, this would be an API call
      // await fetch(`/api/integrations/bundle/bundles/${id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ active: !bundle.active })
      // });
      
      // Update the local state
      setBundle({ ...bundle, active: !bundle.active });
    },
    [bundle],
  );

  const handleSyncInventory = useCallback(
    async () => {
      // In a real app, this would be an API call
      // await fetch(`/api/integrations/bundle/sync`, { method: 'POST' });
      
      // Show a success message
      alert('Inventory sync initiated');
    },
    [],
  );

  const tabs = [
    {
      id: 'details',
      content: 'Details',
      panelID: 'details-panel',
    },
    {
      id: 'inventory',
      content: 'Inventory Changes',
      panelID: 'inventory-panel',
    },
  ];

  if (isLoading || !bundle) {
    return (
      <Page
        title="Bundle Details"
        breadcrumbs={[{ content: 'Bundles', url: '/bundle/list' }]}
      >
        <Card>
          <Card.Section>
            <SkeletonBodyText lines={10} />
          </Card.Section>
        </Card>
      </Page>
    );
  }

  const componentRows = bundle.components.map(component => [
    component.product.title,
    component.product.shopifyId,
    component.quantity,
    component.product.inventoryQuantity,
    `$${component.product.price.toFixed(2)}`
  ]);

  const inventoryChangeRows = inventoryChanges.map(change => [
    change.product.title,
    change.reason === 'order_created' ? 'Order Created' :
    change.reason === 'order_cancelled' ? 'Order Cancelled' :
    change.reason === 'manual_adjustment' ? 'Manual Adjustment' :
    'Bundle Sync',
    change.orderId || '-',
    change.quantityChange > 0 ? `+${change.quantityChange}` : change.quantityChange,
    change.previousQuantity,
    change.newQuantity,
    new Date(change.createdAt).toLocaleString()
  ]);

  return (
    <Page
      title={bundle.mainProduct.title}
      breadcrumbs={[{ content: 'Bundles', url: '/bundle/list' }]}
      primaryAction={{
        content: 'Edit Bundle',
        onAction: handleEditBundle
      }}
      secondaryActions={[
        {
          content: bundle.active ? 'Deactivate' : 'Activate',
          onAction: handleToggleActive
        },
        {
          content: 'Sync Inventory',
          onAction: handleSyncInventory
        },
        {
          content: 'Delete',
          destructive: true,
          onAction: handleDeleteBundle
        }
      ]}
    >
      <Tabs tabs={tabs} selected={selectedTab} onSelect={handleTabChange}>
        <Card>
          {selectedTab === 0 && (
            <>
              <Card.Section>
                <LegacyStack>
                  <LegacyStack.Item fill>
                    <TextContainer>
                      <Text variant="headingMd" as="h2">
                        Bundle Information
                      </Text>
                    </TextContainer>
                  </LegacyStack.Item>
                  <Badge status={bundle.active ? 'success' : 'warning'}>
                    {bundle.active ? 'Active' : 'Inactive'}
                  </Badge>
                </LegacyStack>
              </Card.Section>
              <Card.Section>
                <Layout>
                  <Layout.Section oneHalf>
                    <TextContainer>
                      <Text variant="headingMd" as="h3">
                        Main Product
                      </Text>
                      <LegacyStack vertical>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Product Title:</Text>
                          </LegacyStack.Item>
                          <Text>{bundle.mainProduct.title}</Text>
                        </LegacyStack>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Shopify ID:</Text>
                          </LegacyStack.Item>
                          <Text>{bundle.mainProduct.shopifyId}</Text>
                        </LegacyStack>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Inventory Quantity:</Text>
                          </LegacyStack.Item>
                          <Text>{bundle.mainProduct.inventoryQuantity}</Text>
                        </LegacyStack>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Price:</Text>
                          </LegacyStack.Item>
                          <Text>${bundle.mainProduct.price.toFixed(2)}</Text>
                        </LegacyStack>
                      </LegacyStack>
                    </TextContainer>
                  </Layout.Section>
                  <Layout.Section oneHalf>
                    <TextContainer>
                      <Text variant="headingMd" as="h3">
                        Bundle Details
                      </Text>
                      <LegacyStack vertical>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Created:</Text>
                          </LegacyStack.Item>
                          <Text>{new Date(bundle.createdAt).toLocaleString()}</Text>
                        </LegacyStack>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Last Updated:</Text>
                          </LegacyStack.Item>
                          <Text>{new Date(bundle.updatedAt).toLocaleString()}</Text>
                        </LegacyStack>
                        <LegacyStack>
                          <LegacyStack.Item fill>
                            <Text>Component Products:</Text>
                          </LegacyStack.Item>
                          <Text>{bundle.components.length}</Text>
                        </LegacyStack>
                      </LegacyStack>
                    </TextContainer>
                  </Layout.Section>
                </Layout>
              </Card.Section>
              <Card.Section>
                <TextContainer>
                  <Text variant="headingMd" as="h3">
                    Component Products
                  </Text>
                </TextContainer>
                <DataTable
                  columnContentTypes={['text', 'text', 'numeric', 'numeric', 'text']}
                  headings={['Product', 'Shopify ID', 'Quantity', 'Available', 'Price']}
                  rows={componentRows}
                />
              </Card.Section>
            </>
          )}
          {selectedTab === 1 && (
            <>
              <Card.Section>
                <TextContainer>
                  <Text variant="headingMd" as="h2">
                    Inventory Changes
                  </Text>
                  <Text>
                    Recent inventory changes related to this bundle.
                  </Text>
                </TextContainer>
              </Card.Section>
              <Card.Section>
                {inventoryChangeRows.length > 0 ? (
                  <DataTable
                    columnContentTypes={['text', 'text', 'text', 'text', 'numeric', 'numeric', 'text']}
                    headings={['Product', 'Reason', 'Order ID', 'Change', 'Previous', 'New', 'Date']}
                    rows={inventoryChangeRows}
                  />
                ) : (
                  <Banner status="info">
                    <p>No inventory changes found for this bundle.</p>
                  </Banner>
                )}
              </Card.Section>
            </>
          )}
        </Card>
      </Tabs>
    </Page>
  );
};

export default BundleDetail;