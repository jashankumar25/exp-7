// ============================================================
// src/config/redis.js — REDIS CONNECTION
// Creates and exports a single Redis client instance using
// ioredis. This client is reused everywhere in the app
// (PlaylistService, CacheInvalidator) to avoid multiple
// connections — this is the Singleton pattern.
// ============================================================

const Redis = require('ioredis'); // ioredis is a high-performance Redis client for Node.js
const logger = require('../utils/logger');

let redis; // Declare the client variable in outer scope so it can be exported

try {
    // Create a Redis client using the URL from .env:
    // REDIS_URL=redis://localhost:6379
    // ioredis automatically handles reconnection on disconnect
    redis = new Redis(process.env.REDIS_URL);

    // Event: fired when Redis connection is successfully established
    redis.on('connect', () => logger.info('Redis connected'));

    // Event: fired on any Redis error (connection refused, timeout, etc.)
    // We log but don't crash — cache failures should not kill the server
    redis.on('error', (err) => logger.error('Redis error', err));

} catch (err) {
    // If ioredis itself throws during initialization (bad URL format, etc.)
    logger.error('Redis initialization failed', err);
}

// Export the single redis client instance
// All other files import this same instance:
//   const redis = require('../config/redis');
module.exports = redis;
