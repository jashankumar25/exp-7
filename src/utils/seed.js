require('dotenv').config();
const mongoose = require('mongoose');
const { Song, Playlist } = require('../models/Playlist');
const logger = require('./logger');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        logger.info('Seeding database...');

        await Song.deleteMany({});
        await Playlist.deleteMany({});

        const songs = [
            { title: 'Blinding Lights', artist: 'The Weeknd', genre: 'Pop', popularity: 95 },
            { title: 'Bohemian Rhapsody', artist: 'Queen', genre: 'Rock', popularity: 98 },
            { title: 'Levitating', artist: 'Dua Lipa', genre: 'Pop', popularity: 90 },
            { title: 'Stairway to Heaven', artist: 'Led Zeppelin', genre: 'Rock', popularity: 97 },
            { title: 'Gods Plan', artist: 'Drake', genre: 'Hip Hop', popularity: 92 },
        ];

        const savedSongs = await Song.insertMany(songs);
        logger.info(`Seeded ${savedSongs.length} songs`);

        const playlist = new Playlist({
            name: 'My Favorites',
            description: 'Top songs',
            ownerId: 'user123',
            songs: [savedSongs[0]._id, savedSongs[1]._id],
            genres: ['Pop', 'Rock']
        });

        await playlist.save();
        logger.info('Seeded initial playlist');

        process.exit(0);
    } catch (err) {
        logger.error('Seeding failed', err);
        process.exit(1);
    }
};

seedData();
