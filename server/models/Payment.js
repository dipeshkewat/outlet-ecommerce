const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    provider: { type: String, enum: ['razorpay', 'cod'], required: true },
    providerOrderId: { type: String, default: '' },
    providerPaymentId: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 }, // in paise
    status: {
      type: String,
      enum: ['created', 'paid', 'failed', 'refunded'],
      default: 'created',
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

paymentSchema.index({ providerPaymentId: 1 }, { sparse: true });

module.exports = mongoose.model('Payment', paymentSchema);
