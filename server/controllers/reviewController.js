const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { productId, isHidden: false } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, numReviews: 0 });
  }
}

exports.addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!productId || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Valid productId and rating (1-5) are required.' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Please write a short review comment.' });
    }

    // Verify customer actually purchased this product (not cancelled/pending)
    const purchasedOrder = await Order.findOne({
      userId: req.user._id,
      orderStatus: { $in: ['Confirmed', 'Processing', 'Shipped', 'Delivered'] },
      'items.productId': productId,
    });

    if (!purchasedOrder) {
      return res.status(403).json({
        message: 'You can only review products you have purchased.',
      });
    }

    const review = await Review.findOneAndUpdate(
      { userId: req.user._id, productId },
      { rating: numericRating, comment: comment.trim(), isHidden: false },
      { upsert: true, new: true, runValidators: true }
    ).populate('userId', 'name');

    await recalculateProductRating(review.productId);

    res.status(201).json({ message: 'Review submitted!', review });
  } catch (err) {
    next(err);
  }
};

module.exports.recalculateProductRating = recalculateProductRating;
