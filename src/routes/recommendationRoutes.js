const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/RecommendationController');
const apiRateLimiter = require('../middleware/rateLimiter');

router.get('/', apiRateLimiter, recommendationController.get);

module.exports = router;
