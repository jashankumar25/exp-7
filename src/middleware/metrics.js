// ============================================================
// src/middleware/metrics.js — REQUEST METRICS LOGGER
// Records and logs key observability data for every HTTP request:
//   - HTTP Method (GET, POST, PUT, DELETE)
//   - URL path
//   - Response status code (200, 201, 404, 429, 500...)
//   - Response time in milliseconds
//   - Cache hit/miss status (if set by the controller)
//
// In production: these metrics would be sent to Prometheus/Grafana
// for dashboards, alerts, and SLA monitoring.
// SOLID: Single Responsibility — only measures and logs, nothing else.
// ============================================================

const logger = require('../utils/logger');

// Express middleware signature: (req, res, next)
//   req  → incoming HTTP request
//   res  → outgoing HTTP response
//   next → function to call the next middleware in the chain
const metricsMiddleware = (req, res, next) => {

    // Record the exact timestamp when this request arrived
    const start = Date.now(); // milliseconds since Unix epoch

    // Listen to the 'finish' event on the response object
    // 'finish' fires AFTER the response has been fully sent to the client
    // This lets us measure total server processing time accurately
    res.on('finish', () => {

        // Calculate how long the request took to process
        const duration = Date.now() - start; // e.g., 18ms

        // Log the request summary in a structured format:
        // [INFO] GET /playlist/69ea82... - 200 [18ms]
        logger.info(`${req.method} ${req.originalUrl} - ${res.statusCode} [${duration}ms]`);

        // If the controller set res.locals.cacheHit, log it
        // res.locals is a per-request storage object in Express
        // PlaylistController sets: res.locals.cacheHit = true/false
        if (res.locals.cacheHit !== undefined) {
            logger.info(`Cache Hit: ${res.locals.cacheHit}`);
            // Output: "Cache Hit: true" or "Cache Hit: false"
        }
    });

    // Call next() to pass control to the next middleware or route handler
    // Without this, the request would hang and never get a response
    next();
};

module.exports = metricsMiddleware;
