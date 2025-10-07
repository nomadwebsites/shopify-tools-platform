const mongoose = require('mongoose');

// Define valid integration types
const integrationTypes = [
  'bundle',
  'etsy',
  'ebay'
];

const integrationSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: integrationTypes,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  enabled: {
    type: Boolean,
    default: false
  },
  settings: {
    type: Object,
    default: {}
  },
  shopDomain: {
    type: String,
    required: true
  }
}, { timestamps: true });

// Create a compound index on type and shopDomain
integrationSchema.index({ type: 1, shopDomain: 1 }, { unique: true });

const Integration = mongoose.model('Integration', integrationSchema);

module.exports = Integration;