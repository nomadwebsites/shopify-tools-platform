const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const productSchema = new Schema({
  shopifyId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  handle: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  price: {
    type: Number,
    required: true
  },
  inventoryQuantity: {
    type: Number,
    default: 0
  },
  inventoryManagement: {
    type: String,
    enum: ['shopify', 'not_managed'],
    default: 'shopify'
  },
  shopDomain: {
    type: String,
    required: true
  }
}, { timestamps: true });

// Create a compound index on shopifyId and shopDomain
productSchema.index({ shopifyId: 1, shopDomain: 1 }, { unique: true });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;