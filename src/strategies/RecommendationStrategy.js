/**
 * Strategy interface for recommendations
 */
class RecommendationStrategy {
    async recommend(params) {
        throw new Error('Recommend method must be implemented');
    }
}

module.exports = RecommendationStrategy;
