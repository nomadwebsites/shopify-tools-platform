const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bundleSchema = new Schema({
  mainProduct: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  components: [{
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  active: {
    type: Boolean,
    default: true
  },
  shopDomain: {
    type: String,
    required: true
  }
}, { timestamps: true });

// Create a compound index on mainProduct and shopDomain
bundleSchema.index({ mainProduct: 1, shopDomain: 1 }, { unique: true });

const Bundle = mongoose.model('Bundle', bundleSchema);

module.exports = Bundle;