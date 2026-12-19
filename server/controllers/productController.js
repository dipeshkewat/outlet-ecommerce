const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');

exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      featured,
      newArrival,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
    }

    if (category && category !== 'all') {
      // Support category slug or ObjectId
      const catDoc = await Category.findOne({
        $or: [
          { slug: category.toLowerCase() },
          ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : []),
        ],
        isActive: true,
      });
      if (catDoc) {
        filter.categoryId = catDoc._id;
      } else {
        return res.json({ products: [], total: 0, page: 1, totalPages: 0 });
      }
    }

    // minPrice / maxPrice from query are in rupees; convert to paise
    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Math.round(Number(minPrice) * 100) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Math.round(Number(maxPrice) * 100) };
    }

    if (featured === 'true') filter.isFeatured = true;
    if (newArrival === 'true') filter.isNewArrival = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { rating: -1, numReviews: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: id, isActive: true }
      : { slug: id.toLowerCase(), isActive: true };

    const product = await Product.findOne(query).populate('categoryId', 'name slug');
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const reviews = await Review.find({ productId: product._id, isHidden: false })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.json({ product, reviews });
  } catch (err) {
    next(err);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};
