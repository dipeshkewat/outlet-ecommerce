const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', cartController.getCart);
router.post('/items', cartController.addCartItem);
router.patch('/items/:itemId', cartController.updateCartItem);
router.delete('/items/:itemId', cartController.removeCartItem);
router.post('/apply-coupon', cartController.applyCoupon);

module.exports = router;
