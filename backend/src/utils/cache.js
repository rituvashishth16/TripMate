/**
 * Lightweight in-memory TTL cache and rate-limiting helper.
 * Prevents redundant external API calls and respects OpenStreetMap / Nominatim usage policies.
 */

class SimpleCache {
  constructor(defaultTtlMs = 15 * 60 * 1000, maxSize = 200) {
    this.cache = new Map();
    this.defaultTtlMs = defaultTtlMs;
    this.maxSize = maxSize;
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  set(key, data, ttlMs = this.defaultTtlMs) {
    // Evict oldest entry if maximum size reached
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  has(key) {
    return this.get(key) !== null;
  }

  clear() {
    this.cache.clear();
  }
}

// Global cache instances for destinations, places, and weather
const destinationCache = new SimpleCache(30 * 60 * 1000); // 30 minutes for geocoding
const placesCache = new SimpleCache(15 * 60 * 1000);      // 15 minutes for fresh POIs
const stalePlacesCache = new SimpleCache(6 * 60 * 60 * 1000); // 6 hours fallback for genuine cached POIs
const weatherCache = new SimpleCache(20 * 60 * 1000);     // 20 minutes for forecasts

// Rate limiter for Nominatim: ensures at least 1000ms between calls as required by usage policy
let lastNominatimCall = 0;
const throttleNominatim = async () => {
  const now = Date.now();
  const timeSinceLast = now - lastNominatimCall;
  if (timeSinceLast < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 1000 - timeSinceLast));
  }
  lastNominatimCall = Date.now();
};

module.exports = {
  destinationCache,
  placesCache,
  stalePlacesCache,
  weatherCache,
  throttleNominatim,
};
