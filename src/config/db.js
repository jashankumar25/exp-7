// ============================================================
// src/config/db.js — MONGODB CONNECTION
// Responsible for connecting to the MongoDB database using
// Mongoose. Called once at server startup from server.js.
// SOLID: Single Responsibility — only handles DB connection.
// ============================================================

const mongoose = require('mongoose'); // ODM (Object Document Mapper) for MongoDB
const logger   = require('../utils/logger'); // Custom console logger

// connectDB is an async function because mongoose.connect() returns a Promise
const connectDB = async () => {
    try {
        // process.env.MONGODB_URI is loaded from .env file:
        // MONGODB_URI=mongodb://localhost:27017/playlist_service
        await mongoose.connect(process.env.MONGODB_URI);

        // Log success — this appears in the server terminal on startup
        logger.info('MongoDB connected successfully');
    } catch (err) {
        // If MongoDB is not running or URI is wrong, log the error
        logger.error('MongoDB connection error', err);

        // Exit the Node.js process with failure code 1
        // This prevents the server from running without a database
        process.exit(1);
    }
};

// Export the function so server.js can call it: connectDB()
module.exports = connectDB;
