const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: 'Too many authentication attempts. Please try again shortly.' },
});

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/logout', authController.logout);

router.get('/me', protect, authController.getMe);
router.patch('/me', protect, authController.updateProfile);
router.patch('/password', protect, authController.changePassword);
router.post('/addresses', protect, authController.addAddress);
router.delete('/addresses/:addressId', protect, authController.deleteAddress);

module.exports = router;
