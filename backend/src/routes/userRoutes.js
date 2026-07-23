const express = require('express');
const router = express.Router();
const { getUsers, toggleBlockUser, deleteUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.route('/')
  .get(protect, adminOnly, getUsers);

router.route('/:id/block')
  .put(protect, adminOnly, toggleBlockUser);

router.route('/:id')
  .delete(protect, adminOnly, deleteUser);

module.exports = router;
