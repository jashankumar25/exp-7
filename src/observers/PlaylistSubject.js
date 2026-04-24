// ============================================================
// src/observers/PlaylistSubject.js — OBSERVER PATTERN SUBJECT
// The "Publisher" (Subject) in the Observer Design Pattern.
// It maintains a list of observer objects and broadcasts
// events to all of them when playlist state changes.
//
// Exported as a SINGLETON so all parts of the app share the
// same subject and the same list of registered observers.
// ============================================================

class PlaylistSubject {

    constructor() {
        // The observers array holds all registered listener objects
        // Each observer must implement an update(event, data) method
        this.observers = [];
    }

    addObserver(observer) {
        // Register a new observer (e.g., CacheInvalidator, EmailNotifier)
        // SOLID — Open/Closed: add new behavior by adding new observers,
        // not by modifying PlaylistService
        this.observers.push(observer);
    }

    removeObserver(observer) {
        // Unregister an observer (filter it out of the array)
        // Uses reference equality: obs !== observer
        this.observers = this.observers.filter(obs => obs !== observer);
    }

    notify(event, data) {
        // Broadcast the event to ALL registered observers
        // Each observer's update() method is called with:
        //   event: string like 'PLAYLIST_UPDATED', 'PLAYLIST_DELETED'
        //   data:  the playlist document or { id } object
        this.observers.forEach(observer => observer.update(event, data));
    }
}

// Export a SINGLE shared instance (Singleton pattern via module caching)
// Node.js caches module exports — the same object is returned everywhere
module.exports = new PlaylistSubject();
