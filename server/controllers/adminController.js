const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Settings = require('../models/Settings');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { getStoreSettings, slugify } = require('../utils/pricing');
const { restoreStockOnce } = require('./orderController');
const { recalculateProductRating } = require('./reviewController');

// Allowed order status transitions
const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Shipped', 'Cancelled'],
  Processing: ['Shipped', 'Delivered', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: ['Refunded'],
  Cancelled: [],
  Refunded: [],
};

exports.getDashboardOverview = async (req, res, next) => {
  try {
    const settings = await getStoreSettings();

    const [
      totalOrders,
      pendingOrders,
      totalCustomers,
      lowStockProducts,
      recentOrders,
      revenueAgg,
      salesChartAgg,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ['Pending', 'Confirmed', 'Processing'] } }),
      User.countDocuments({ role: 'customer' }),
      Product.find({ isActive: true, stock: { $lte: settings.lowStockThreshold } })
        .select('name sku stock price')
        .sort({ stock: 1 })
        .limit(8),
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totals.total' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totals.total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    res.json({
      stats: {
        totalRevenue,
        totalOrders,
        pendingOrders,
        totalCustomers,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentOrders,
      salesChart: salesChartAgg.map((d) => ({
        date: d._id,
        revenue: Math.round(d.revenue / 100), // rupees for chart display
        orders: d.orders,
      })),
    });
  } catch (err) {
    next(err);
  }
};

exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }
    if (!isCloudinaryConfigured) {
      return res.status(503).json({
        message:
          'Cloudinary is not configured in server/.env. You can paste an image URL directly or configure Cloudinary credentials.',
      });
    }

    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'ecom-outlet/products',
    });

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    next(err);
  }
};

exports.getAdminProducts = async (req, res, next) => {
  try {
    const { search, category, status } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }];
    }
    if (category && category !== 'all') {
      filter.categoryId = category;
    }
    if (status === 'active') filter.isActive = true;
    else if (status === 'inactive') filter.isActive = false;

    const products = await Product.find(filter)
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ products });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      mrp,
      categoryId,
      stock,
      sku,
      images,
      isFeatured,
      isNewArrival,
      isActive,
    } = req.body;

    if (!name?.trim() || !description?.trim() || !categoryId) {
      return res.status(400).json({ message: 'Name, description, and category are required.' });
    }

    // Price & MRP arrive in rupees from admin form; store as paise
    const pricePaise = Math.round(Number(price) * 100);
    const mrpPaise = mrp ? Math.round(Number(mrp) * 100) : pricePaise;
    const stockNum = parseInt(stock, 10);

    if (!Number.isFinite(pricePaise) || pricePaise < 100) {
      return res.status(400).json({ message: 'Price must be at least ₹1.' });
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      return res.status(400).json({ message: 'Stock must be 0 or greater.' });
    }

    const baseSlug = slugify(name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      price: pricePaise,
      mrp: Math.max(mrpPaise, pricePaise),
      categoryId,
      stock: stockNum,
      sku: sku?.trim() ? sku.trim().toUpperCase() : undefined,
      images: Array.isArray(images) ? images.filter((i) => i?.url) : [],
      isFeatured: Boolean(isFeatured),
      isNewArrival: Boolean(isNewArrival),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    await product.populate('categoryId', 'name slug');
    res.status(201).json({ message: 'Product created.', product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const {
      name,
      description,
      price,
      mrp,
      categoryId,
      stock,
      sku,
      images,
      isFeatured,
      isNewArrival,
      isActive,
    } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) {
      const pricePaise = Math.round(Number(price) * 100);
      if (!Number.isFinite(pricePaise) || pricePaise < 100) {
        return res.status(400).json({ message: 'Price must be at least ₹1.' });
      }
      product.price = pricePaise;
    }
    if (mrp !== undefined && mrp !== '') {
      const mrpPaise = Math.round(Number(mrp) * 100);
      product.mrp = Math.max(mrpPaise, product.price);
    }
    if (categoryId !== undefined) product.categoryId = categoryId;
    if (stock !== undefined) {
      const stockNum = parseInt(stock, 10);
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        return res.status(400).json({ message: 'Stock must be 0 or greater.' });
      }
      product.stock = stockNum;
    }
    if (sku !== undefined) product.sku = sku.trim() ? sku.trim().toUpperCase() : undefined;
    if (Array.isArray(images)) product.images = images.filter((i) => i?.url);
    if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
    if (isNewArrival !== undefined) product.isNewArrival = Boolean(isNewArrival);
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();
    await product.populate('categoryId', 'name slug');
    res.json({ message: 'Product updated.', product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // PRD 10: A product with existing order history should normally be deactivated rather than permanently deleted.
    const hasOrders = await Order.exists({ 'items.productId': product._id });
    if (hasOrders) {
      product.isActive = false;
      await product.save();
      return res.json({
        message: 'Product has order history, so it was deactivated instead of permanently deleted.',
        deactivated: true,
        product,
      });
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted permanently.', deactivated: false });
  } catch (err) {
    next(err);
  }
};

// Categories
exports.getAdminCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    const counts = await Product.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

    res.json({
      categories: categories.map((cat) => ({
        ...cat.toObject(),
        productCount: countMap[cat._id.toString()] || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, image, icon, isActive } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const category = await Category.create({
      name: name.trim(),
      slug: slugify(name),
      description: description?.trim() || '',
      image: image?.trim() || '',
      icon: icon?.trim() || 'Package',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json({ message: 'Category created.', category });
  } catch (err) {
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { name, description, image, icon, isActive } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (name !== undefined && name.trim()) {
      category.name = name.trim();
      category.slug = slugify(name);
    }
    if (description !== undefined) category.description = description.trim();
    if (image !== undefined) category.image = image.trim();
    if (icon !== undefined) category.icon = icon.trim();
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();
    res.json({ message: 'Category updated.', category });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const inUse = await Product.exists({ categoryId: req.params.id });
    if (inUse) {
      return res.status(400).json({
        message: 'Cannot delete a category that still has products. Reassign those products first.',
      });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
};

// Orders
exports.getAdminOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.orderStatus = status;
    }

    let orders = await Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.userId?.name?.toLowerCase().includes(q) ||
          o.userId?.email?.toLowerCase().includes(q)
      );
    }

    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (status && status !== order.orderStatus) {
      const allowed = ALLOWED_TRANSITIONS[order.orderStatus] || [];
      if (!allowed.includes(status)) {
        return res.status(400).json({
          message: `Cannot change order status from "${order.orderStatus}" to "${status}".`,
        });
      }

      if (status === 'Cancelled') {
        await restoreStockOnce(order);
        if (order.paymentStatus === 'paid') {
          order.paymentStatus = 'refunded';
        }
      }

      if (status === 'Refunded') {
        order.paymentStatus = 'refunded';
      }

      // If COD order is delivered, mark payment collected if requested or keep configurable
      if (status === 'Delivered' && order.paymentMethod === 'cod' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'paid';
      }

      order.orderStatus = status;
      order.statusHistory.push({
        status,
        note: note?.trim() || `Order marked as ${status} by admin.`,
      });
    }

    if (paymentStatus && ['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    await order.populate('userId', 'name email');
    res.json({ message: 'Order updated.', order });
  } catch (err) {
    next(err);
  }
};

// Customers
exports.getAdminCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$userId',
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['Cancelled', 'Refunded']] },
                0,
                '$totals.total',
              ],
            },
          },
        },
      },
    ]);

    const statsMap = Object.fromEntries(
      orderStats.map((s) => [s._id.toString(), { orderCount: s.orderCount, totalSpent: s.totalSpent }])
    );

    res.json({
      customers: customers.map((c) => ({
        ...c.toObject(),
        orderCount: statsMap[c._id.toString()]?.orderCount || 0,
        totalSpent: statsMap[c._id.toString()]?.totalSpent || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// Coupons
exports.getAdminCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minCartValue = 0,
      startAt,
      expiresAt,
      usageLimit = 100,
      isActive = true,
    } = req.body;

    if (!code?.trim() || !discountType || !discountValue || !startAt || !expiresAt) {
      return res.status(400).json({ message: 'All coupon fields are required.' });
    }

    const numericVal = Number(discountValue);
    if (discountType === 'percentage' && (numericVal < 1 || numericVal > 90)) {
      return res.status(400).json({ message: 'Percentage discount must be between 1% and 90%.' });
    }

    const storedDiscount =
      discountType === 'fixed' ? Math.round(numericVal * 100) : Math.round(numericVal);
    const storedMinCart = Math.round(Number(minCartValue || 0) * 100);

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: storedDiscount,
      minCartValue: storedMinCart,
      startAt: new Date(startAt),
      expiresAt: new Date(expiresAt),
      usageLimit: parseInt(usageLimit, 10) || 100,
      isActive: Boolean(isActive),
    });

    res.status(201).json({ message: 'Coupon created.', coupon });
  } catch (err) {
    next(err);
  }
};

exports.toggleCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    res.json({ message: 'Coupon status updated.', coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
};

// Reviews moderation
exports.getAdminReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('userId', 'name email')
      .populate('productId', 'name slug')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

exports.toggleReviewVisibility = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }
    review.isHidden = !review.isHidden;
    await review.save();
    await recalculateProductRating(review.productId);
    res.json({ message: 'Review visibility updated.', review });
  } catch (err) {
    next(err);
  }
};

// Reports
exports.getAdminReports = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const settings = await getStoreSettings();
    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }

    const matchStage = {
      orderStatus: { $nin: ['Cancelled', 'Refunded'] },
      ...(Object.keys(dateFilter).length ? { createdAt: dateFilter } : {}),
    };

    const [salesSummary, bestSellers, lowStockProducts, ordersByStatus] = await Promise.all([
      Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totals.total' },
            orderCount: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: matchStage },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 10 },
      ]),
      Product.find({ isActive: true, stock: { $lte: settings.lowStockThreshold } })
        .select('name sku stock price')
        .sort({ stock: 1 }),
      Order.aggregate([
        ...(Object.keys(dateFilter).length ? [{ $match: { createdAt: dateFilter } }] : []),
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      summary: {
        totalRevenue: salesSummary[0]?.totalRevenue || 0,
        orderCount: salesSummary[0]?.orderCount || 0,
      },
      bestSellers,
      lowStockProducts,
      ordersByStatus,
    });
  } catch (err) {
    next(err);
  }
};

// Settings
exports.getSettings = async (req, res, next) => {
  try {
    const settings = await getStoreSettings();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const {
      storeName,
      supportEmail,
      lowStockThreshold,
      deliveryCharge,
      freeShippingThreshold,
    } = req.body;

    const settings = await getStoreSettings();
    if (storeName !== undefined) settings.storeName = storeName.trim();
    if (supportEmail !== undefined) settings.supportEmail = supportEmail.trim();
    if (lowStockThreshold !== undefined) {
      settings.lowStockThreshold = Math.max(1, parseInt(lowStockThreshold, 10) || 5);
    }
    if (deliveryCharge !== undefined) {
      settings.deliveryCharge = Math.max(0, Math.round(Number(deliveryCharge) * 100));
    }
    if (freeShippingThreshold !== undefined) {
      settings.freeShippingThreshold = Math.max(0, Math.round(Number(freeShippingThreshold) * 100));
    }

    await settings.save();
    res.json({ message: 'Store settings saved.', settings });
  } catch (err) {
    next(err);
  }
};
