const RecommendationStrategy = require('./RecommendationStrategy');
const { Song } = require('../models/Playlist');

class PopularityStrategy extends RecommendationStrategy {
    async recommend({ limit = 5 }) {
        return await Song.find().sort({ popularity: -1 }).limit(limit);
    }
}

module.exports = PopularityStrategy;
