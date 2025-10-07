import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  Card,
  ResourceList,
  ResourceItem,
  TextStyle,
  Badge,
  Button,
  LegacyStack,
  Filters,
  ChoiceList,
  TextField
} from '@shopify/polaris';

const BundleList = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [bundles, setBundles] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [queryValue, setQueryValue] = useState('');
  const [sortValue, setSortValue] = useState('updated_at_desc');
  const [statusFilter, setStatusFilter] = useState(['active', 'inactive']);

  useEffect(() => {
    // Fetch bundles from the API
    const fetchBundles = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await fetch('/api/integrations/bundle/bundles');
        // const data = await response.json();
        
        // For now, we'll just use mock data
        const mockBundles = [
          {
            id: '1',
            mainProduct: {
              title: 'Summer Essentials Bundle',
              inventoryQuantity: 10
            },
            components: [
              { product: { title: 'Sunscreen' }, quantity: 1 },
              { product: { title: 'Beach Towel' }, quantity: 1 },
              { product: { title: 'Sunglasses' }, quantity: 1 }
            ],
            active: true,
            createdAt: '2023-05-15T10:30:00Z',
            updatedAt: '2023-06-01T14:45:00Z'
          },
          {
            id: '2',
            mainProduct: {
              title: 'Winter Survival Kit',
              inventoryQuantity: 5
            },
            components: [
              { product: { title: 'Gloves' }, quantity: 1 },
              { product: { title: 'Scarf' }, quantity: 1 },
              { product: { title: 'Hot Chocolate Mix' }, quantity: 2 }
            ],
            active: true,
            createdAt: '2023-07-20T09:15:00Z',
            updatedAt: '2023-07-25T11:30:00Z'
          },
          {
            id: '3',
            mainProduct: {
              title: 'Home Office Setup',
              inventoryQuantity: 0
            },
            components: [
              { product: { title: 'Desk Lamp' }, quantity: 1 },
              { product: { title: 'Notebook' }, quantity: 2 },
              { product: { title: 'Pen Set' }, quantity: 1 }
            ],
            active: false,
            createdAt: '2023-08-10T13:45:00Z',
            updatedAt: '2023-08-15T16:20:00Z'
          }
        ];
        
        setBundles(mockBundles);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching bundles:', error);
        setIsLoading(false);
      }
    };

    fetchBundles();
  }, []);

  const handleQueryValueChange = useCallback(
    (value) => setQueryValue(value),
    [],
  );

  const handleStatusFilterChange = useCallback(
    (value) => setStatusFilter(value),
    [],
  );

  const handleSortChange = useCallback(
    (value) => setSortValue(value),
    [],
  );

  const handleSelectionChange = useCallback(
    (selectedItems) => setSelectedItems(selectedItems),
    [],
  );

  const handleViewBundle = useCallback(
    (id) => navigate(`/bundle/detail/${id}`),
    [navigate],
  );

  const handleEditBundle = useCallback(
    (id) => navigate(`/bundle/edit/${id}`),
    [navigate],
  );

  const handleDeleteBundle = useCallback(
    (id) => {
      // In a real app, this would be an API call
      // await fetch(`/api/integrations/bundle/bundles/${id}`, { method: 'DELETE' });
      
      // For now, we'll just update the local state
      setBundles(bundles.filter(bundle => bundle.id !== id));
    },
    [bundles],
  );

  const filteredBundles = bundles.filter(bundle => {
    const matchesQuery = bundle.mainProduct.title.toLowerCase().includes(queryValue.toLowerCase());
    const matchesStatus = statusFilter.includes(bundle.active ? 'active' : 'inactive');
    return matchesQuery && matchesStatus;
  });

  const sortedBundles = [...filteredBundles].sort((a, b) => {
    switch (sortValue) {
      case 'title_asc':
        return a.mainProduct.title.localeCompare(b.mainProduct.title);
      case 'title_desc':
        return b.mainProduct.title.localeCompare(a.mainProduct.title);
      case 'inventory_asc':
        return a.mainProduct.inventoryQuantity - b.mainProduct.inventoryQuantity;
      case 'inventory_desc':
        return b.mainProduct.inventoryQuantity - a.mainProduct.inventoryQuantity;
      case 'updated_at_asc':
        return new Date(a.updatedAt) - new Date(b.updatedAt);
      case 'updated_at_desc':
      default:
        return new Date(b.updatedAt) - new Date(a.updatedAt);
    }
  });

  const filters = [
    {
      key: 'status',
      label: 'Status',
      filter: (
        <ChoiceList
          title="Status"
          titleHidden
          choices={[
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
          ]}
          selected={statusFilter}
          onChange={handleStatusFilterChange}
          allowMultiple
        />
      ),
    },
  ];

  const sortOptions = [
    { label: 'Newest update', value: 'updated_at_desc' },
    { label: 'Oldest update', value: 'updated_at_asc' },
    { label: 'Title A-Z', value: 'title_asc' },
    { label: 'Title Z-A', value: 'title_desc' },
    { label: 'Inventory: Low to High', value: 'inventory_asc' },
    { label: 'Inventory: High to Low', value: 'inventory_desc' },
  ];

  return (
    <Page
      title="Bundles"
      primaryAction={{
        content: 'Create Bundle',
        onAction: () => navigate('/bundle/create')
      }}
    >
      <Card>
        <Card.Section>
          <Filters
            queryValue={queryValue}
            filters={filters}
            onQueryChange={handleQueryValueChange}
            onQueryClear={() => setQueryValue('')}
            onClearAll={() => {
              setQueryValue('');
              setStatusFilter(['active', 'inactive']);
            }}
          />
        </Card.Section>
        <ResourceList
          loading={isLoading}
          resourceName={{ singular: 'bundle', plural: 'bundles' }}
          items={sortedBundles}
          selectedItems={selectedItems}
          onSelectionChange={handleSelectionChange}
          sortValue={sortValue}
          sortOptions={sortOptions}
          onSortChange={handleSortChange}
          renderItem={(bundle) => {
            const { id, mainProduct, components, active } = bundle;
            const shortcutActions = [
              {
                content: 'View',
                onAction: () => handleViewBundle(id)
              },
              {
                content: 'Edit',
                onAction: () => handleEditBundle(id)
              },
              {
                content: 'Delete',
                destructive: true,
                onAction: () => handleDeleteBundle(id)
              }
            ];

            return (
              <ResourceItem
                id={id}
                shortcutActions={shortcutActions}
                onClick={() => handleViewBundle(id)}
              >
                <LegacyStack>
                  <LegacyStack.Item fill>
                    <h3>
                      <TextStyle variation="strong">
                        {mainProduct.title}
                      </TextStyle>
                    </h3>
                  </LegacyStack.Item>
                  <LegacyStack.Item>
                    <Badge status={active ? 'success' : 'warning'}>
                      {active ? 'Active' : 'Inactive'}
                    </Badge>
                  </LegacyStack.Item>
                </LegacyStack>
                <div>Inventory: {mainProduct.inventoryQuantity}</div>
                <div>
                  Components: {components.map(c => `${c.quantity}x ${c.product.title}`).join(', ')}
                </div>
              </ResourceItem>
            );
          }}
        />
      </Card>
    </Page>
  );
};

export default BundleList;