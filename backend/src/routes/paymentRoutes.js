const express = require('express');
const router = express.Router();
const { createCheckoutSession, stripeWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Checkout session endpoint
router.post('/checkout', protect, createCheckoutSession);

// Webhook endpoint (Requires raw request body for signature verification)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;
