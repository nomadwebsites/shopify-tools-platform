const Shop = require('./Shop');
const Integration = require('./Integration');

// Bundle integration models
const Bundle = require('./integrations/bundle/Bundle');
const Product = require('./integrations/bundle/Product');
const InventoryChange = require('./integrations/bundle/InventoryChange');

module.exports = {
  Shop,
  Integration,
  Bundle,
  Product,
  InventoryChange
};