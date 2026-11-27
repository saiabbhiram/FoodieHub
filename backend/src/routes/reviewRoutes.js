const express = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { reviewValidator } = require('../validators/userReviewValidator');

const router = express.Router();

router.get('/', reviewController.listReviews);
router.post('/', authenticate, reviewValidator, validateRequest, reviewController.createReview);

module.exports = router;
