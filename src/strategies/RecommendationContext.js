// ============================================================
// src/strategies/RecommendationContext.js — STRATEGY CONTEXT
// The Context class in the Strategy Pattern.
// It holds a reference to the currently active strategy and
// delegates all work to that strategy's recommend() method.
//
// KEY BENEFIT: The caller (RecommendationService) doesn't need
// to know WHICH algorithm is running — it just calls
// context.getRecommendations() and the right one executes.
// ============================================================

class RecommendationContext {

    constructor(strategy) {
        // Store the initial strategy passed during construction
        // e.g., new RecommendationContext(new PopularityStrategy())
        this.strategy = strategy;
    }

    setStrategy(strategy) {
        // Replace the active strategy at runtime
        // This is what makes the pattern "dynamic" — swap algorithms
        // without creating a new context object
        this.strategy = strategy;
    }

    async getRecommendations(params) {
        // Delegate to the currently active strategy
        // All strategies implement: recommend(params) → returns array of songs
        // This is "programming to an interface" (Dependency Inversion)
        return await this.strategy.recommend(params);
    }
}

module.exports = RecommendationContext;
