const mongoose = require('mongoose');

const stockAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  email: {
    type: String,
    required: true
  },
  notified: {
    type: Boolean,
    default: false
  },
  notifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Prevent duplicate alerts
stockAlertSchema.index({ user: 1, product: 1 }, { unique: true });

module.exports = mongoose.models.StockAlert || mongoose.model('StockAlert', stockAlertSchema);
