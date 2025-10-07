import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Button,
  Select,
  LegacyStack,
  TextContainer,
  Text,
  Banner,
  ResourceList,
  ResourceItem,
  TextStyle,
  Modal,
  DataTable,
  Checkbox
} from '@shopify/polaris';

const BundleCreate = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [mainProduct, setMainProduct] = useState(null);
  const [components, setComponents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [isActive, setIsActive] = useState(true);

  // Mock products for search
  const mockProducts = [
    { id: '1', title: 'Sunscreen', shopifyId: '111222333', inventoryQuantity: 25, price: 15.99 },
    { id: '2', title: 'Beach Towel', shopifyId: '444555666', inventoryQuantity: 18, price: 24.99 },
    { id: '3', title: 'Sunglasses', shopifyId: '777888999', inventoryQuantity: 12, price: 19.99 },
    { id: '4', title: 'Flip Flops', shopifyId: '123123123', inventoryQuantity: 30, price: 12.99 },
    { id: '5', title: 'Beach Ball', shopifyId: '456456456', inventoryQuantity: 15, price: 9.99 },
    { id: '6', title: 'Summer Essentials Bundle', shopifyId: '123456789', inventoryQuantity: 10, price: 49.99 }
  ];

  const handleSearchChange = useCallback(
    (value) => {
      setSearchQuery(value);
      
      if (value.length > 2) {
        setIsSearching(true);
        
        // In a real app, this would be an API call
        // const fetchProducts = async () => {
        //   const response = await fetch(`/api/products/search?query=${value}`);
        //   const data = await response.json();
        //   setSearchResults(data);
        //   setIsSearching(false);
        // };
        // fetchProducts();
        
        // For now, we'll just filter the mock products
        const filteredProducts = mockProducts.filter(product => 
          product.title.toLowerCase().includes(value.toLowerCase())
        );
        setSearchResults(filteredProducts);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    },
    [],
  );

  const handleSelectMainProduct = useCallback(
    (product) => {
      setMainProduct(product);
      setSearchQuery('');
      setSearchResults([]);
    },
    [],
  );

  const handleOpenModal = useCallback(
    () => {
      setIsModalOpen(true);
      setSearchQuery('');
      setSearchResults([]);
    },
    [],
  );

  const handleCloseModal = useCallback(
    () => {
      setIsModalOpen(false);
      setSelectedProduct(null);
      setQuantity('1');
    },
    [],
  );

  const handleSelectComponentProduct = useCallback(
    (product) => {
      setSelectedProduct(product);
    },
    [],
  );

  const handleAddComponent = useCallback(
    () => {
      if (selectedProduct && quantity) {
        const newComponent = {
          product: selectedProduct,
          quantity: parseInt(quantity, 10)
        };
        
        setComponents([...components, newComponent]);
        handleCloseModal();
      }
    },
    [selectedProduct, quantity, components, handleCloseModal],
  );

  const handleRemoveComponent = useCallback(
    (index) => {
      const newComponents = [...components];
      newComponents.splice(index, 1);
      setComponents(newComponents);
    },
    [components],
  );

  const handleUpdateQuantity = useCallback(
    (index, newQuantity) => {
      const newComponents = [...components];
      newComponents[index].quantity = parseInt(newQuantity, 10) || 1;
      setComponents(newComponents);
    },
    [components],
  );

  const handleSubmit = useCallback(
    async () => {
      if (!mainProduct) {
        alert('Please select a main product');
        return;
      }
      
      if (components.length === 0) {
        alert('Please add at least one component product');
        return;
      }
      
      setIsLoading(true);
      
      try {
        // In a real app, this would be an API call
        // const response = await fetch('/api/integrations/bundle/bundles', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({
        //     mainProductId: mainProduct.shopifyId,
        //     components: components.map(c => ({
        //       productId: c.product.shopifyId,
        //       quantity: c.quantity
        //     })),
        //     active: isActive
        //   })
        // });
        // const data = await response.json();
        
        // Navigate to the bundle detail page
        // navigate(`/bundle/detail/${data.id}`);
        
        // For now, we'll just navigate back to the list
        navigate('/bundle/list');
      } catch (error) {
        console.error('Error creating bundle:', error);
        setIsLoading(false);
      }
    },
    [mainProduct, components, isActive, navigate],
  );

  const componentRows = components.map((component, index) => [
    component.product.title,
    <TextField
      key={`quantity-${index}`}
      type="number"
      value={component.quantity.toString()}
      onChange={(value) => handleUpdateQuantity(index, value)}
      min={1}
    />,
    component.product.inventoryQuantity,
    <Button
      key={`remove-${index}`}
      plain
      destructive
      onClick={() => handleRemoveComponent(index)}
    >
      Remove
    </Button>
  ]);

  return (
    <Page
      title="Create Bundle"
      breadcrumbs={[{ content: 'Bundles', url: '/bundle/list' }]}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Main Product
                </Text>
                <Text>
                  Select the main product that customers will purchase.
                </Text>
              </TextContainer>
            </Card.Section>
            <Card.Section>
              {mainProduct ? (
                <LegacyStack alignment="center">
                  <LegacyStack.Item fill>
                    <TextContainer>
                      <Text variant="headingMd">{mainProduct.title}</Text>
                      <Text>Shopify ID: {mainProduct.shopifyId}</Text>
                      <Text>Inventory: {mainProduct.inventoryQuantity}</Text>
                      <Text>Price: ${mainProduct.price.toFixed(2)}</Text>
                    </TextContainer>
                  </LegacyStack.Item>
                  <Button onClick={() => setMainProduct(null)}>
                    Change
                  </Button>
                </LegacyStack>
              ) : (
                <FormLayout>
                  <TextField
                    label="Search for a product"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Start typing to search..."
                    autoComplete="off"
                  />
                  {isSearching && <div>Searching...</div>}
                  {searchResults.length > 0 && (
                    <ResourceList
                      resourceName={{ singular: 'product', plural: 'products' }}
                      items={searchResults}
                      renderItem={(product) => {
                        return (
                          <ResourceItem
                            id={product.id}
                            onClick={() => handleSelectMainProduct(product)}
                          >
                            <h3>
                              <TextStyle variation="strong">
                                {product.title}
                              </TextStyle>
                            </h3>
                            <div>Inventory: {product.inventoryQuantity}</div>
                            <div>Price: ${product.price.toFixed(2)}</div>
                          </ResourceItem>
                        );
                      }}
                    />
                  )}
                </FormLayout>
              )}
            </Card.Section>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <Card.Section>
              <LegacyStack>
                <LegacyStack.Item fill>
                  <TextContainer>
                    <Text variant="headingMd" as="h2">
                      Component Products
                    </Text>
                    <Text>
                      Add products that make up this bundle. When the main product is sold,
                      inventory for these components will be reduced.
                    </Text>
                  </TextContainer>
                </LegacyStack.Item>
                <Button primary onClick={handleOpenModal}>
                  Add Component
                </Button>
              </LegacyStack>
            </Card.Section>
            <Card.Section>
              {components.length > 0 ? (
                <DataTable
                  columnContentTypes={['text', 'text', 'numeric', 'text']}
                  headings={['Product', 'Quantity', 'Available', 'Actions']}
                  rows={componentRows}
                />
              ) : (
                <Banner status="info">
                  <p>No component products added yet. Click "Add Component" to add products to this bundle.</p>
                </Banner>
              )}
            </Card.Section>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <Card.Section>
              <TextContainer>
                <Text variant="headingMd" as="h2">
                  Bundle Settings
                </Text>
              </TextContainer>
              <FormLayout>
                <Checkbox
                  label="Bundle is active"
                  checked={isActive}
                  onChange={setIsActive}
                  helpText="When active, inventory will be automatically synced between the main product and components."
                />
              </FormLayout>
            </Card.Section>
            <Card.Section>
              <LegacyStack distribution="equalSpacing">
                <Button onClick={() => navigate('/bundle/list')}>
                  Cancel
                </Button>
                <Button primary onClick={handleSubmit} loading={isLoading}>
                  Create Bundle
                </Button>
              </LegacyStack>
            </Card.Section>
          </Card>
        </Layout.Section>
      </Layout>

      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        title="Add Component Product"
        primaryAction={{
          content: 'Add to Bundle',
          onAction: handleAddComponent,
          disabled: !selectedProduct
        }}
        secondaryActions={[
          {
            content: 'Cancel',
            onAction: handleCloseModal
          }
        ]}
      >
        <Modal.Section>
          <FormLayout>
            <TextField
              label="Search for a product"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Start typing to search..."
              autoComplete="off"
            />
            {isSearching && <div>Searching...</div>}
            {searchResults.length > 0 && (
              <ResourceList
                resourceName={{ singular: 'product', plural: 'products' }}
                items={searchResults}
                selectedItems={selectedProduct ? [selectedProduct.id] : []}
                selectable
                onSelectionChange={(selectedItems) => {
                  if (selectedItems.length > 0) {
                    const selected = searchResults.find(p => p.id === selectedItems[0]);
                    setSelectedProduct(selected);
                  } else {
                    setSelectedProduct(null);
                  }
                }}
                renderItem={(product) => {
                  return (
                    <ResourceItem
                      id={product.id}
                      onClick={() => handleSelectComponentProduct(product)}
                    >
                      <h3>
                        <TextStyle variation="strong">
                          {product.title}
                        </TextStyle>
                      </h3>
                      <div>Inventory: {product.inventoryQuantity}</div>
                      <div>Price: ${product.price.toFixed(2)}</div>
                    </ResourceItem>
                  );
                }}
              />
            )}
            {selectedProduct && (
              <TextField
                label="Quantity"
                type="number"
                value={quantity}
                onChange={setQuantity}
                min={1}
                helpText="Number of units required for each bundle"
              />
            )}
          </FormLayout>
        </Modal.Section>
      </Modal>
    </Page>
  );
};

export default BundleCreate;