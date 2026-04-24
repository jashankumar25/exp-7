const recommendationService = require('../services/RecommendationService');
const logger = require('../utils/logger');

class RecommendationController {
    async get(req, res) {
        try {
            const { type, genres, limit } = req.query;
            const recommendations = await recommendationService.getRecommendations(type, { 
                genres: genres ? genres.split(',') : [], 
                limit: parseInt(limit) || 5 
            });
            res.status(200).json(recommendations);
        } catch (err) {
            logger.error('Get recommendations error', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}

module.exports = new RecommendationController();
