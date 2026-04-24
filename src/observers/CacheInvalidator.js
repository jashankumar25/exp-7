// ============================================================
// src/observers/CacheInvalidator.js — OBSERVER (LISTENER)
// The "Subscriber" in the Observer Design Pattern.
// This observer reacts to playlist update/delete events by
// deleting the corresponding Redis cache key.
//
// Why this design?
//   PlaylistService does NOT call redis.del() directly.
//   It only fires an event via playlistSubject.notify().
//   This decouples the service from the cache layer —
//   you could remove caching entirely without touching PlaylistService.
// ============================================================

const redis  = require('../config/redis');  // Redis client for cache deletion
const logger = require('../utils/logger');  // Console logger

class CacheInvalidator {

    // update() is the Observer interface method
    // It is called automatically by PlaylistSubject.notify()
    // Parameters:
    //   event → string: 'PLAYLIST_UPDATED' or 'PLAYLIST_DELETED'
    //   data  → object: the playlist document or { id } with the playlist ID
    async update(event, data) {

        // Only react to UPDATE and DELETE events
        // CREATED events don't need cache invalidation (nothing cached yet)
        if (event === 'PLAYLIST_UPDATED' || event === 'PLAYLIST_DELETED') {

            // Extract the playlist ID from the data object
            // For UPDATED: data is the full playlist document → data._id or data.id
            // For DELETED: data is { id: playlistId }
            const playlistId = data.id || data._id;

            try {
                // Delete the Redis key: "playlist:<id>"
                // After deletion, the NEXT GET request will be a Cache MISS
                // and will re-fetch fresh data from MongoDB
                await redis.del(`playlist:${playlistId}`);

                // Confirm in server logs that cache was cleared
                logger.info(`Cache invalidated for playlist:${playlistId}`);

            } catch (err) {
                // Cache deletion failed — log but don't crash
                // The MongoDB data is still correct; cache will expire on its own via TTL
                logger.error(`Failed to invalidate cache for playlist:${playlistId}`, err);
            }
        }
        // Events like 'PLAYLIST_CREATED' fall through silently (no cache to clear)
    }
}

// Export the CLASS (not an instance) — server.js creates:
//   playlistSubject.addObserver(new CacheInvalidator())
module.exports = CacheInvalidator;
