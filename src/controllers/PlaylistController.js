// ============================================================
// src/controllers/PlaylistController.js — HTTP REQUEST HANDLER
// The controller layer sits between the HTTP routes and the
// business logic (PlaylistService). Its ONLY job is to:
//   1. Extract data from the HTTP request (req.body, req.params)
//   2. Call the appropriate service method
//   3. Send the HTTP response with the correct status code
//
// SOLID — Single Responsibility Principle:
//   The controller does NOT contain business logic or DB queries.
//   All logic lives in PlaylistService.
// ============================================================

const playlistService = require('../services/PlaylistService'); // Business logic layer
const logger          = require('../utils/logger');              // Console logger

class PlaylistController {

    // ── POST /playlist ───────────────────────────────────────
    // Creates a new playlist. Called when client sends POST request.
    async create(req, res) {
        try {
            // req.body contains the parsed JSON request body, e.g.:
            // { name: "My List", ownerId: "user1", genres: ["Pop"] }
            const playlist = await playlistService.createPlaylist(req.body);

            // 201 Created: standard HTTP status for successful resource creation
            res.status(201).json(playlist);

        } catch (err) {
            logger.error('Create playlist error', err);
            // 500 Internal Server Error: unexpected failure
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    // ── GET /playlist/:id ────────────────────────────────────
    // Returns a single playlist by its MongoDB _id.
    // Implements Cache-Aside: the service checks Redis first.
    async getOne(req, res) {
        try {
            // req.params.id = the :id segment from the URL
            // e.g., GET /playlist/69ea8206c9f9879743d976c9 → id = "69ea8206..."
            const { data, cacheHit } = await playlistService.getPlaylist(req.params.id);

            // If no playlist found in MongoDB, return 404
            if (!data) return res.status(404).json({ error: 'Playlist not found' });

            // Store cacheHit flag in res.locals so metricsMiddleware can log it
            // res.locals is a per-request storage object (cleared after response)
            res.locals.cacheHit = cacheHit;

            // 200 OK with the playlist data as JSON
            res.status(200).json(data);

        } catch (err) {
            logger.error('Get playlist error', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    // ── PUT /playlist/:id ────────────────────────────────────
    // Updates an existing playlist. Also triggers cache invalidation
    // via the Observer pattern (automatically through PlaylistService).
    async update(req, res) {
        try {
            // req.params.id → the playlist to update
            // req.body → the fields to change, e.g., { name: "New Name" }
            const playlist = await playlistService.updatePlaylist(req.params.id, req.body);

            // 404 if the playlist ID doesn't exist in MongoDB
            if (!playlist) return res.status(404).json({ error: 'Playlist not found' });

            // 200 OK with the UPDATED playlist document
            res.status(200).json(playlist);

        } catch (err) {
            logger.error('Update playlist error', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    // ── DELETE /playlist/:id ─────────────────────────────────
    // Deletes a playlist and triggers cache invalidation via Observer.
    async delete(req, res) {
        try {
            const playlist = await playlistService.deletePlaylist(req.params.id);

            // 404 if playlist doesn't exist
            if (!playlist) return res.status(404).json({ error: 'Playlist not found' });

            // 204 No Content: successful deletion with no body to return
            // Standard REST convention for DELETE operations
            res.status(204).send();

        } catch (err) {
            logger.error('Delete playlist error', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}

// Export a single instance — shared across all route handlers
module.exports = new PlaylistController();
