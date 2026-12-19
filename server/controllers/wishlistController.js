const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
      path: 'productIds',
      match: { isActive: true },
      populate: { path: 'categoryId', select: 'name slug' },
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
    }

    res.json({ products: wishlist.productIds || [] });
  } catch (err) {
    next(err);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required.' });
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.user._id, productIds: [] });
    }

    const exists = wishlist.productIds.some((id) => id.toString() === productId);
    if (exists) {
      wishlist.productIds = wishlist.productIds.filter((id) => id.toString() !== productId);
    } else {
      wishlist.productIds.push(productId);
    }

    await wishlist.save();
    await wishlist.populate({
      path: 'productIds',
      match: { isActive: true },
      populate: { path: 'categoryId', select: 'name slug' },
    });

    res.json({
      message: exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
      added: !exists,
      products: wishlist.productIds || [],
    });
  } catch (err) {
    next(err);
  }
};
