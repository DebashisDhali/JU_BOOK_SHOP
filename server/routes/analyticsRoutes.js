const express = require('express');
const router = express.Router();
const { getStats, getSalesTrend, getTopBooks } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/stats', protect, getStats);
router.get('/trend', protect, getSalesTrend);
router.get('/top-books', protect, getTopBooks);

module.exports = router;
