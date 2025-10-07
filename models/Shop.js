const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  shopDomain: {
    type: String,
    required: true,
    unique: true
  },
  accessToken: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  enabledIntegrations: [{
    type: {
      type: String,
      required: true
    },
    settings: {
      type: Object,
      default: {}
    }
  }]
}, { timestamps: true });

const Shop = mongoose.model('Shop', shopSchema);

module.exports = Shop;