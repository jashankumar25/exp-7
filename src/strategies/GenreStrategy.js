const RecommendationStrategy = require('./RecommendationStrategy');
const { Song } = require('../models/Playlist');

class GenreStrategy extends RecommendationStrategy {
    async recommend({ genres, limit = 5 }) {
        return await Song.find({ genre: { $in: genres } }).limit(limit);
    }
}

module.exports = GenreStrategy;
