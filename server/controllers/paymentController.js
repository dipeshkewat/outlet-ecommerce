const crypto = require('crypto');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const { razorpayInstance, isRazorpayConfigured } = require('../config/razorpay');
const { deductStockAtomically } = require('./orderController');

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ message: 'orderId is required.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Order is already paid.' });
    }

    if (!isRazorpayConfigured || !razorpayInstance) {
      return res.status(503).json({
        message:
          'Razorpay test credentials are not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env, or use Cash on Delivery.',
      });
    }

    const rzpOrder = await razorpayInstance.orders.create({
      amount: order.totals.total, // already in paise
      currency: 'INR',
      receipt: order.orderNumber,
    });

    await Payment.create({
      orderId: order._id,
      provider: 'razorpay',
      providerOrderId: rzpOrder.id,
      amount: order.totals.total,
      status: 'created',
    });

    res.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderNumber: order.orderNumber,
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification details.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    // Idempotency check: safe if provider or browser sends confirmation twice
    if (order.paymentStatus === 'paid') {
      return res.json({
        message: 'Payment already verified.',
        order,
      });
    }

    if (!isRazorpayConfigured) {
      return res.status(503).json({ message: 'Razorpay is not configured on the server.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { orderId: order._id, providerOrderId: razorpay_order_id },
        { status: 'failed', providerPaymentId: razorpay_payment_id }
      );
      order.paymentStatus = 'failed';
      order.statusHistory.push({
        status: order.orderStatus,
        note: 'Razorpay signature verification failed.',
      });
      await order.save();
      return res.status(400).json({ message: 'Payment verification failed.' });
    }

    // Deduct stock atomically once upon verified payment
    if (!order.stockDeducted) {
      await deductStockAtomically(order.items);
      order.stockDeducted = true;
    }

    order.paymentStatus = 'paid';
    order.orderStatus = 'Confirmed';
    order.statusHistory.push({
      status: 'Confirmed',
      note: `Online payment verified (${razorpay_payment_id}).`,
    });
    await order.save();

    await Payment.findOneAndUpdate(
      { orderId: order._id, providerOrderId: razorpay_order_id },
      {
        status: 'paid',
        providerPaymentId: razorpay_payment_id,
      }
    );

    if (order.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: order.couponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    // Clear customer cart after confirmed payment
    await Cart.findOneAndUpdate({ userId: req.user._id }, { $set: { items: [] } });

    res.json({
      message: 'Payment verified and order confirmed!',
      order,
    });
  } catch (err) {
    next(err);
  }
};
