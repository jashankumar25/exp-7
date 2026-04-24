// ============================================================
// src/services/PlaylistService.js — BUSINESS LOGIC + CACHE-ASIDE
// This is the core service for playlist operations.
// It implements the Cache-Aside (Lazy Loading) caching strategy:
//   1. Check Redis first
//   2. On miss: fetch from MongoDB, then store in Redis
//   3. On update/delete: notify observers (cache gets cleared)
// SOLID: Single Responsibility — only handles playlist business logic.
// ============================================================

const { Playlist }     = require('../models/Playlist');     // Mongoose model for DB operations
const redis            = require('../config/redis');          // Redis client for caching
const playlistSubject  = require('../observers/PlaylistSubject'); // Observer pattern subject
const logger           = require('../utils/logger');           // Console logger

class PlaylistService {

    // ── CREATE ───────────────────────────────────────────────
    async createPlaylist(data) {
        // Create a new Mongoose document from the request data
        const playlist = new Playlist(data);

        // Save to MongoDB (async DB write)
        await playlist.save();

        // Notify observers that a playlist was created
        // (Currently no observer reacts to CREATED, but it's extensible)
        playlistSubject.notify('PLAYLIST_CREATED', playlist);

        return playlist; // Return the saved document (includes _id, timestamps)
    }

    // ── READ (with Cache-Aside Strategy) ─────────────────────
    async getPlaylist(id) {

        // ── STEP 1: Check Redis Cache ──────────────────────────
        try {
            const cachedPlaylist = await redis.get(`playlist:${id}`);
            // Key format: "playlist:<MongoDB_ObjectId>"
            // e.g., "playlist:69ea8206c9f9879743d976c9"

            if (cachedPlaylist) {
                // ✅ CACHE HIT — data exists in Redis
                logger.info(`Cache Hit for playlist:${id}`);
                // Parse the JSON string back to an object and return
                return { data: JSON.parse(cachedPlaylist), cacheHit: true };
            }
        } catch (err) {
            // Redis might be down — log but continue to MongoDB fallback
            logger.error('Redis fetch error', err);
        }

        // ── STEP 2: Cache Miss — Query MongoDB ────────────────
        logger.info(`Cache Miss for playlist:${id}`);

        // .populate('songs') replaces song ObjectIds with full song documents
        const playlist = await Playlist.findById(id).populate('songs');

        // ── STEP 3: Store result in Redis for future requests ─
        if (playlist) {
            try {
                await redis.set(
                    `playlist:${id}`,         // Redis key
                    JSON.stringify(playlist),  // Value must be a string
                    'EX',                      // EX = set expiry
                    3600                       // TTL = 3600 seconds = 1 hour
                );
                // After 1 hour, Redis auto-deletes this key
            } catch (err) {
                logger.error('Redis set error', err);
            }
        }

        // Return the MongoDB result with cacheHit=false flag
        return { data: playlist, cacheHit: false };
    }

    // ── UPDATE ───────────────────────────────────────────────
    async updatePlaylist(id, data) {
        // findByIdAndUpdate: finds document by _id, applies changes, returns NEW version
        // { new: true } → return the updated document (not the old one)
        const playlist = await Playlist.findByIdAndUpdate(id, data, { new: true });

        if (playlist) {
            // Notify ALL registered observers about the update event
            // CacheInvalidator will react by deleting the Redis key
            playlistSubject.notify('PLAYLIST_UPDATED', playlist);
            // Server log: "Cache invalidated for playlist:<id>"
        }

        return playlist; // Return updated playlist (or null if not found)
    }

    // ── DELETE ───────────────────────────────────────────────
    async deletePlaylist(id) {
        // findByIdAndDelete: removes the document from MongoDB
        const playlist = await Playlist.findByIdAndDelete(id);

        if (playlist) {
            // Notify observers that playlist was deleted
            // CacheInvalidator reacts: redis.del('playlist:<id>')
            playlistSubject.notify('PLAYLIST_DELETED', { id });
        }

        return playlist; // Return the deleted document (or null if not found)
    }
}

// Export a single instance (Singleton pattern)
// All controllers share the same PlaylistService instance
module.exports = new PlaylistService();
