const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Payment = require('../models/Payment');
const { calculateTotals } = require('../utils/pricing');

function generateOrderNumber() {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `ORD-${ts}${rand}`;
}

/**
 * Atomically deduct stock for all items in an order.
 * Rolls back already-deducted items if any product has insufficient stock.
 */
async function deductStockAtomically(items) {
  const deducted = [];
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new Error(`Insufficient stock for "${item.name}".`);
      }
      deducted.push(item);
    }
  } catch (err) {
    // Rollback any items already deducted
    for (const d of deducted) {
      await Product.findByIdAndUpdate(d.productId, { $inc: { stock: d.quantity } });
    }
    throw err;
  }
}

async function restoreStockOnce(order) {
  if (!order.stockDeducted || order.stockRestored) {
    return;
  }
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
  }
  order.stockRestored = true;
}

exports.createOrder = async (req, res, next) => {
  try {
    const { address, couponCode, paymentMethod } = req.body;

    if (!['cod', 'razorpay'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method. Choose COD or Razorpay.' });
    }

    if (
      !address ||
      !address.fullName?.trim() ||
      !address.phone?.trim() ||
      !address.street?.trim() ||
      !address.city?.trim() ||
      !address.state?.trim() ||
      !address.postalCode?.trim()
    ) {
      return res.status(400).json({ message: 'Complete delivery address is required.' });
    }

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const orderItems = [];
    for (const ci of cart.items) {
      const product = ci.productId;
      if (!product || !product.isActive) {
        return res.status(400).json({ message: 'One or more products in your cart are unavailable.' });
      }
      if (ci.quantity > product.stock) {
        return res.status(400).json({
          message: `Only ${product.stock} unit(s) available for "${product.name}".`,
        });
      }
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: ci.quantity,
        image: product.images?.[0]?.url || '',
      });
    }

    const totals = await calculateTotals(orderItems, couponCode || null);
    if (couponCode && totals.couponError) {
      return res.status(400).json({ message: totals.couponError });
    }

    const addressSnapshot = {
      fullName: address.fullName.trim(),
      phone: address.phone.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country?.trim() || 'India',
    };

    // For COD, deduct stock immediately and confirm order
    if (paymentMethod === 'cod') {
      await deductStockAtomically(orderItems);
    }

    const initialStatus = paymentMethod === 'cod' ? 'Confirmed' : 'Pending';
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: req.user._id,
      items: orderItems,
      addressSnapshot,
      totals: {
        subtotal: totals.subtotal,
        discount: totals.discount,
        deliveryCharge: totals.deliveryCharge,
        total: totals.total,
      },
      couponCode: totals.appliedCoupon ? totals.appliedCoupon.code : null,
      paymentMethod,
      orderStatus: initialStatus,
      paymentStatus: 'pending',
      stockDeducted: paymentMethod === 'cod',
      statusHistory: [
        {
          status: initialStatus,
          note:
            paymentMethod === 'cod'
              ? 'Order placed with Cash on Delivery.'
              : 'Order created. Awaiting online payment.',
        },
      ],
    });

    if (paymentMethod === 'cod') {
      if (totals.appliedCoupon) {
        await Coupon.findByIdAndUpdate(totals.appliedCoupon._id, { $inc: { usedCount: 1 } });
      }
      await Payment.create({
        orderId: order._id,
        provider: 'cod',
        amount: totals.total,
        status: 'created',
      });
      // Clear cart after COD order
      cart.items = [];
      await cart.save();
    }

    res.status(201).json({
      message:
        paymentMethod === 'cod'
          ? 'Order placed successfully!'
          : 'Order initialized. Complete payment to confirm.',
      order,
    });
  } catch (err) {
    if (err.message?.startsWith('Insufficient stock')) {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isOwner = order.userId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this order.' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
};

exports.cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own orders.' });
    }

    const cancellableStatuses = ['Pending', 'Confirmed', 'Processing'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Orders in "${order.orderStatus}" status cannot be cancelled.`,
      });
    }

    await restoreStockOnce(order);

    order.orderStatus = 'Cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    order.statusHistory.push({
      status: 'Cancelled',
      note: 'Cancelled by customer.',
    });

    await order.save();
    res.json({ message: 'Order cancelled successfully.', order });
  } catch (err) {
    next(err);
  }
};

module.exports.deductStockAtomically = deductStockAtomically;
module.exports.restoreStockOnce = restoreStockOnce;
