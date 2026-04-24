// ============================================================
// src/middleware/rateLimiter.js — API RATE LIMITER
// Uses express-rate-limit to enforce a maximum number of
// requests per IP address within a sliding time window.
//
// Configuration: 5 requests per minute per IP.
// On exceed: returns HTTP 429 Too Many Requests.
//
// Algorithm used: Fixed Window Counter
//   - Request count resets every 60 seconds
//   - Simple and fast — counters stored in memory
//   - For production clusters: use Redis store to share counts
//     across multiple server instances
// ============================================================

const rateLimit = require('express-rate-limit'); // Rate limiting middleware
const logger    = require('../utils/logger');     // Console logger

const apiRateLimiter = rateLimit({

    // windowMs: the length of the rate limit window in milliseconds
    // 1 * 60 * 1000 = 60,000ms = 1 minute
    windowMs: 1 * 60 * 1000,

    // max: maximum number of requests allowed per IP within the window
    // After 5 requests, the 6th request gets a 429 response
    max: 5,

    // message: the JSON body returned when rate limit is exceeded
    message: {
        status:  429,
        error:   'Too Many Requests',
        message: 'You have exceeded the 5 requests per minute limit.'
    },

    // handler: custom function called when the rate limit is exceeded
    // Overrides the default behavior to add a logger.warn call
    handler: (req, res, next, options) => {
        // Log which IP address exceeded the limit
        // req.ip = client IP, e.g., ::1 (IPv6 loopback = localhost)
        logger.warn(`Rate limit exceeded by IP: ${req.ip}`);

        // Send the 429 response with the message defined above
        res.status(options.statusCode).send(options.message);
    },

    // standardHeaders: true → adds RateLimit-* headers to every response
    // Clients can read these headers to know their remaining quota:
    //   RateLimit-Policy: 5;w=60
    //   RateLimit-Limit: 5
    //   RateLimit-Remaining: 3
    //   RateLimit-Reset: 42
    standardHeaders: true,

    // legacyHeaders: false → disables the older X-RateLimit-* headers
    // (deprecated format — we use the modern standard above)
    legacyHeaders: false,
});

// Export the configured middleware function
// Used in routes: router.get('/', apiRateLimiter, controller.method)
module.exports = apiRateLimiter;
