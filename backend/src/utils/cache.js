// Simple in-memory TTL cache for lightweight lookups.
// Not suitable for distributed deployments or large payloads.

class TTLCache {
  constructor() {
    this.store = new Map();
  }

  /**
   * Retrieve a cached value if it has not expired.
   * @param {string} key
   * @returns {*|undefined}
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt && entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  /**
   * Store a value with an optional TTL.
   * @param {string} key
   * @param {*} value
   * @param {number} ttlMs
   */
  set(key, value, ttlMs = 0) {
    const expiresAt = ttlMs ? Date.now() + ttlMs : null;
    this.store.set(key, { value, expiresAt });
  }

  /**
   * Remove an entry from the cache.
   * @param {string} key
   */
  delete(key) {
    this.store.delete(key);
  }
}

module.exports = new TTLCache();
module.exports.TTLCache = TTLCache;
