const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { addReview, getProductReviews } = require('../controllers/reviewController');

// Public: Read Reviews
router.get('/:productId', getProductReviews);

// Private: Write Review
router.post('/:productId', protect, addReview);

module.exports = router;