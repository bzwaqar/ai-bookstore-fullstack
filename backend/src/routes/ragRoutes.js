const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/ragController');
const { protect, optionalProtect } = require('../middleware/auth');

// POST /api/chat - RAG conversational search endpoint (optional login for guests)
router.post('/chat', optionalProtect, chat);

module.exports = router;
