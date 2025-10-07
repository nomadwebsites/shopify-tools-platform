const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const inventoryChangeSchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'Bundle'
  },
  orderId: {
    type: String
  },
  quantityChange: {
    type: Number,
    required: true
  },
  previousQuantity: {
    type: Number,
    required: true
  },
  newQuantity: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true,
    enum: ['order_created', 'order_cancelled', 'manual_adjustment', 'bundle_sync']
  },
  shopDomain: {
    type: String,
    required: true
  }
}, { timestamps: true });

const InventoryChange = mongoose.model('InventoryChange', inventoryChangeSchema);

module.exports = InventoryChange;