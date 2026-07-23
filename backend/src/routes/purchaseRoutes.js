const express = require('express');
const router = express.Router();
const { createCheckoutSession, verifySession, getUserPurchases, stripeWebhook } = require('../controllers/purchaseController');
const { protect, optionalProtect } = require('../middleware/auth');

// Checkout session endpoint (optional login for guest checkout)
router.post('/checkout', optionalProtect, createCheckoutSession);

// Verification endpoint (optional login)
router.post('/verify', optionalProtect, verifySession);

// Get user orders list (optional login for guest order history)
router.get('/my-orders', optionalProtect, getUserPurchases);

// Webhook endpoint (Requires raw request body for signature verification)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;
