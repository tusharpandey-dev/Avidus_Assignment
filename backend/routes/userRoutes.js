const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, updateUserStatus, getStats } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/').get(protect, adminOnly, getUsers);
router.route('/stats').get(protect, adminOnly, getStats);
router.route('/:id').delete(protect, adminOnly, deleteUser);
router.route('/:id/status').put(protect, adminOnly, updateUserStatus);

module.exports = router;
