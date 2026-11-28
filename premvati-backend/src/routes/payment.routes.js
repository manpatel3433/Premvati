const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { optionalAuth } = require('../middlewares/auth.middleware');

// Public key retrieval
router.get('/razorpay/key', paymentController.getPublicKey);

// Create Razorpay Order
router.post('/razorpay/create-order', optionalAuth, paymentController.createRazorpayOrder);

// Verify Razorpay Payment Signature
router.post('/razorpay/verify', optionalAuth, paymentController.verifyPayment);

module.exports = router;
