const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/auth');

// Admin only routes for dashboard analytics
router.get('/books', protect, adminOnly, analyticsController.getBookSalesAnalytics);
router.get('/categories', protect, adminOnly, analyticsController.getCategorySalesAnalytics);

// Public or User route to get sales count for a specific book on its details page
router.get('/books/:id', analyticsController.getSingleBookSales);

module.exports = router;
