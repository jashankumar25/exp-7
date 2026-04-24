// ============================================================
// src/models/Playlist.js — DATABASE SCHEMAS
// Defines the structure of data stored in MongoDB using
// Mongoose schemas. Two collections are defined here:
//   1. songs     → individual song documents
//   2. playlists → playlist documents referencing songs
// SOLID: Single Responsibility — only defines data structure.
// ============================================================

const mongoose = require('mongoose'); // Mongoose provides schema definition and model creation

// ── Song Schema ──────────────────────────────────────────────
// Defines the shape of each document in the "songs" collection
const songSchema = new mongoose.Schema({
    title:      { type: String, required: true }, // Song title — mandatory field
    artist:     { type: String, required: true }, // Artist name — mandatory field
    genre:      { type: String, required: true }, // Genre (e.g., Pop, Rock) — used by GenreStrategy
    popularity: { type: Number, default: 0 }      // Score 0-100 — used by PopularityStrategy
});

// ── Playlist Schema ───────────────────────────────────────────
// Defines the shape of each document in the "playlists" collection
const playlistSchema = new mongoose.Schema({
    name:        { type: String, required: true }, // Playlist display name — mandatory
    description: { type: String },                 // Optional description
    ownerId:     { type: String, required: true }, // ID of the user who owns this playlist

    // Array of references to Song documents (not embedded — just ObjectIds)
    // Using ObjectId references enables .populate('songs') to join collections
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],

    // Flat array of genre strings (denormalized for quick genre filtering)
    genres: [String]
},
{
    // Mongoose automatically adds createdAt and updatedAt fields
    // Updated every time the document is saved
    timestamps: true
});

// Create Mongoose models from the schemas
// Model name becomes the MongoDB collection name (lowercased + pluralized):
//   Song → db.songs
//   Playlist → db.playlists
const Song     = mongoose.model('Song', songSchema);
const Playlist = mongoose.model('Playlist', playlistSchema);

// Export both models for use in services and seed script
module.exports = { Song, Playlist };
