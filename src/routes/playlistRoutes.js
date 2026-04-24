// ============================================================
// src/routes/playlistRoutes.js — PLAYLIST API ROUTES
// Maps HTTP method + URL pattern to controller methods.
// Also applies the rate limiter middleware to every route.
//
// Route table:
//   POST   /playlist      → create a new playlist
//   GET    /playlist/:id  → get one playlist by ID
//   PUT    /playlist/:id  → update a playlist
//   DELETE /playlist/:id  → delete a playlist
//
// Middleware order per request:
//   1. apiRateLimiter  → check if IP is under the limit
//   2. controller.*    → handle the actual request
// ============================================================

const express            = require('express');
const router             = express.Router();           // Create a modular, mountable router
const playlistController = require('../controllers/PlaylistController'); // Route handlers
const apiRateLimiter     = require('../middleware/rateLimiter');         // Rate limiter

// POST /playlist
// apiRateLimiter runs first — if limit exceeded, 429 is returned immediately
// If allowed, playlistController.create handles the request
router.post('/',    apiRateLimiter, playlistController.create);

// GET /playlist/:id
// :id is a URL parameter — available as req.params.id in the controller
router.get('/:id',  apiRateLimiter, playlistController.getOne);

// PUT /playlist/:id
// Updates the playlist with the given ID using req.body data
router.put('/:id',  apiRateLimiter, playlistController.update);

// DELETE /playlist/:id
// Deletes the playlist — returns 204 No Content on success
router.delete('/:id', apiRateLimiter, playlistController.delete);

// Export the router to be mounted in server.js:
//   app.use('/playlist', require('./src/routes/playlistRoutes'))
module.exports = router;
