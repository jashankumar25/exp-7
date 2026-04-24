// ============================================================
// src/utils/logger.js — CONSOLE LOGGER UTILITY
// A lightweight, structured logging utility.
// Prefixes every log message with a severity level and
// an ISO timestamp so logs can be sorted and filtered.
//
// Log levels:
//   INFO  → normal operational messages
//   ERROR → failures and exceptions
//   WARN  → rate limit exceeded, cache miss anomalies, etc.
//
// In production: replace console.log/error/warn with a
// library like Winston or Pino to write logs to files,
// Elasticsearch, or Datadog.
// ============================================================

const logger = {

    // info: used for normal flow messages
    // Example output:
    //   [INFO] 2026-04-23T20:33:10.000Z: Server running on port 3000
    //   [INFO] 2026-04-23T20:33:10.000Z: Cache Hit for playlist:69ea82...
    info: (msg) => console.log(`[INFO] ${new Date().toISOString()}: ${msg}`),

    // error: used when an exception or failure occurs
    // The 'err' argument logs the full error stack trace
    // Example output:
    //   [ERROR] 2026-04-23T20:33:10.000Z: MongoDB connection error { ... }
    error: (msg, err) => console.error(`[ERROR] ${new Date().toISOString()}: ${msg}`, err),

    // warn: used for non-critical issues that need attention
    // Example output:
    //   [WARN] 2026-04-23T20:33:10.000Z: Rate limit exceeded by IP: ::1
    warn: (msg) => console.warn(`[WARN] ${new Date().toISOString()}: ${msg}`)
};

// Export the logger object — imported by every other module
module.exports = logger;
