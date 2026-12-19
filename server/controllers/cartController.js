const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { calculateTotals, validateCouponForSubtotal } = require('../utils/pricing');

async function buildCartResponse(userId, couponCode = null) {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'name slug price mrp images stock isActive categoryId',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }

  // Filter out deleted or inactive products automatically
  const validItems = cart.items.filter(
    (item) => item.productId && item.productId.isActive
  );
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const totals = await calculateTotals(
    validItems.map((i) => ({
      price: i.productId.price,
      quantity: i.quantity,
    })),
    couponCode
  );

  return {
    items: validItems,
    totals,
  };
}

exports.getCart = async (req, res, next) => {
  try {
    const { coupon } = req.query;
    const data = await buildCartResponse(req.user._id, coupon || null);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.addCartItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!productId || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Valid productId and quantity >= 1 are required.' });
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or unavailable.' });
    }
    if (product.stock < 1) {
      return res.status(400).json({ message: 'This product is currently out of stock.' });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existing = cart.items.find(
      (item) => item.productId.toString() === productId
    );
    const desiredQty = (existing ? existing.quantity : 0) + qty;

    if (desiredQty > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    if (existing) {
      existing.quantity = desiredQty;
    } else {
      cart.items.push({ productId, quantity: qty });
    }

    await cart.save();
    const data = await buildCartResponse(req.user._id);
    res.status(200).json({ message: 'Added to cart.', ...data });
  } catch (err) {
    next(err);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const qty = parseInt(quantity, 10);

    if (!Number.isInteger(qty) || qty < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative integer.' });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }

    if (qty === 0) {
      item.deleteOne();
    } else {
      const product = await Product.findOne({ _id: item.productId, isActive: true });
      if (!product) {
        item.deleteOne();
        await cart.save();
        return res.status(400).json({ message: 'Product is no longer available.' });
      }
      if (qty > product.stock) {
        return res.status(400).json({
          message: `Only ${product.stock} unit(s) available in stock.`,
        });
      }
      item.quantity = qty;
    }

    await cart.save();
    const data = await buildCartResponse(req.user._id);
    res.json({ message: 'Cart updated.', ...data });
  } catch (err) {
    next(err);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }

    item.deleteOne();
    await cart.save();

    const data = await buildCartResponse(req.user._id);
    res.json({ message: 'Item removed from cart.', ...data });
  } catch (err) {
    next(err);
  }
};

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const data = await buildCartResponse(req.user._id, code);
    if (data.totals.couponError) {
      return res.status(400).json({ message: data.totals.couponError, ...data });
    }
    res.json({ message: 'Coupon applied!', ...data });
  } catch (err) {
    next(err);
  }
};
