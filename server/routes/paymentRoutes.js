const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/create', paymentController.createRazorpayOrder);
router.post('/verify', paymentController.verifyRazorpayPayment);

module.exports = router;
