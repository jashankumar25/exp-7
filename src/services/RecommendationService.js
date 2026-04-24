// ============================================================
// src/services/RecommendationService.js — STRATEGY PATTERN SERVICE
// This service acts as the bridge between the controller and
// the Strategy pattern. It selects the right algorithm at
// runtime based on the 'type' query parameter from the client.
//
// SOLID — Open/Closed Principle:
//   Adding a new recommendation type (e.g., UserHistoryStrategy)
//   only requires adding a new case here and creating the class.
//   No existing code needs to change.
// ============================================================

const RecommendationContext  = require('../strategies/RecommendationContext');
const GenreStrategy          = require('../strategies/GenreStrategy');
const PopularityStrategy     = require('../strategies/PopularityStrategy');
// Uncomment to add a new strategy — no other changes needed:
// const UserHistoryStrategy = require('../strategies/UserHistoryStrategy');

class RecommendationService {

    constructor() {
        // Initialize the Context with a default strategy (Popularity)
        // The context holds whichever strategy is currently active
        this.context = new RecommendationContext(new PopularityStrategy());
    }

    async getRecommendations(type, params) {
        // Dynamically switch the strategy at runtime based on the 'type' value
        // This is the core of the Strategy Pattern:
        // the algorithm is selected without if-else chains in the controller
        switch (type) {
            case 'genre':
                // ?type=genre → use GenreStrategy (filter by genre names)
                this.context.setStrategy(new GenreStrategy());
                break;

            case 'popularity':
                // ?type=popularity → use PopularityStrategy (sort by score)
                this.context.setStrategy(new PopularityStrategy());
                break;

            default:
                // Unknown type → fall back to popularity ranking
                this.context.setStrategy(new PopularityStrategy());
        }

        // Delegate to the currently active strategy's recommend() method
        // 'params' contains: { genres, limit } etc. from query string
        return await this.context.getRecommendations(params);
    }
}

// Export a single shared instance (Singleton)
module.exports = new RecommendationService();
