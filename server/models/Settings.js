const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'Outlet', trim: true },
    supportEmail: { type: String, default: 'support@novacart.in', trim: true },
    currency: { type: String, default: 'INR' },
    lowStockThreshold: { type: Number, default: 5, min: 1 },
    // Stored in paise (e.g., 4900 = ₹49, 99900 = ₹999)
    deliveryCharge: { type: Number, default: 4900, min: 0 },
    freeShippingThreshold: { type: Number, default: 99900, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
