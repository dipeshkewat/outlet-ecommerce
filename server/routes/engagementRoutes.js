const express = require('express');
const reviewController = require('../controllers/reviewController');
const wishlistController = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/reviews', protect, reviewController.addReview);
router.get('/wishlist', protect, wishlistController.getWishlist);
router.post('/wishlist/toggle', protect, wishlistController.toggleWishlist);

module.exports = router;
