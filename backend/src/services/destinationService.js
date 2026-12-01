const {
  destinationCache,
  placesCache,
  stalePlacesCache,
  throttleNominatim,
} = require('../utils/cache');

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const OSM_ATTRIBUTION = '© OpenStreetMap contributors';

const PER_REQUEST_TIMEOUT_MS = 12000;
const FIRST_ENDPOINT_FAILOVER_MS = 7000;
const DEFAULT_OVERALL_DEADLINE_MS = 24000;
const DEFAULT_ENDPOINT_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

// Track per-endpoint cooldown timestamps and in-flight request deduplication
const endpointCooldowns = new Map();
const inFlightDestRequests = new Map();
const inFlightPlacesRequests = new Map();

const DEFAULT_USER_AGENT =
  process.env.NOMINATIM_USER_AGENT ||
  'TripMate/1.0 (contact: support@tripmate.local)';
const OVERPASS_USER_AGENT = 'TripMate/1.0';

/**
 * Compute Haversine distance in meters between two lat/lon coordinates.
 */
const haversineDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/**
 * Compute bounding box [south, west, north, east] around coordinates for a given radius in meters.
 */
const computeBoundingBox = (lat, lon, radiusMeters) => {
  const latDelta = radiusMeters / 111320;
  const cosLat = Math.max(Math.cos((lat * Math.PI) / 180), 0.1);
  const lonDelta = radiusMeters / (111320 * cosLat);

  return {
    south: Math.max(-90, lat - latDelta).toFixed(5),
    west: Math.max(-180, lon - lonDelta).toFixed(5),
    north: Math.min(90, lat + latDelta).toFixed(5),
    east: Math.min(180, lon + lonDelta).toFixed(5),
  };
};

/**
 * Parse HTTP Retry-After header into milliseconds.
 */
const parseRetryAfterMs = (retryAfterHeader) => {
  if (!retryAfterHeader) return 60000;
  const seconds = Number(retryAfterHeader);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return Math.max(seconds * 1000, 60000);
  }
  const dateMs = Date.parse(retryAfterHeader);
  if (!Number.isNaN(dateMs)) {
    return Math.max(dateMs - Date.now(), 60000);
  }
  return 60000;
};

/**
 * Check if an Overpass endpoint is currently in cooldown.
 */
const isEndpointInCooldown = (endpoint) => {
  const until = endpointCooldowns.get(endpoint);
  if (!until) return false;
  if (Date.now() >= until) {
    endpointCooldowns.delete(endpoint);
    return false;
  }
  return true;
};

const setEndpointCooldown = (endpoint, durationMs = DEFAULT_ENDPOINT_COOLDOWN_MS) => {
  endpointCooldowns.set(endpoint, Date.now() + durationMs);
};

/**
 * Determine a clean category string from OpenStreetMap tags.
 */
const determineCategory = (tags) => {
  if (tags.tourism) return `tourism.${tags.tourism}`;
  if (tags.historic) return `historic.${tags.historic}`;
  if (tags.amenity) return `amenity.${tags.amenity}`;
  if (tags.leisure) return `leisure.${tags.leisure}`;
  if (tags.natural) return `natural.${tags.natural}`;
  return 'place';
};

/**
 * Extract clean address string from OSM address tags if present.
 */
const extractAddress = (tags) => {
  const parts = [];
  if (tags['addr:housenumber'] && tags['addr:street']) {
    parts.push(`${tags['addr:housenumber']} ${tags['addr:street']}`);
  } else if (tags['addr:street']) {
    parts.push(tags['addr:street']);
  }
  if (tags['addr:city']) parts.push(tags['addr:city']);
  if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
  if (tags['addr:country']) parts.push(tags['addr:country']);

  return parts.length > 0 ? parts.join(', ') : null;
};

/**
 * Search destinations using Nominatim Geocoding API.
 * @param {string} query - Destination query string
 * @param {Object} [options] - Optional timeoutMs
 * @returns {Promise<Array>} Normalized array of destination results
 */
const searchDestinations = async (query, options = {}) => {
  const normalizedQuery = query.trim().toLowerCase();

  // Check in-memory cache
  const cached = destinationCache.get(normalizedQuery);
  if (cached) {
    return cached;
  }

  // Deduplicate concurrent identical Nominatim lookups
  if (inFlightDestRequests.has(normalizedQuery)) {
    return inFlightDestRequests.get(normalizedQuery);
  }

  const timeoutMs = Math.max(3000, Math.min(options.timeoutMs || 10000, 10000));

  const requestPromise = (async () => {
    // Throttle request to obey Nominatim usage policy (1 request/second)
    await throttleNominatim();

    const searchUrl = `${NOMINATIM_BASE_URL}?q=${encodeURIComponent(query.trim())}&format=json&addressdetails=1&limit=5`;

    let response;
    try {
      response = await fetch(searchUrl, {
        headers: {
          'User-Agent': DEFAULT_USER_AGENT,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const error = new Error('External geocoding service timeout or network error.');
      error.statusCode = 504;
      throw error;
    }

    if (!response.ok) {
      const error = new Error(`External geocoding service error (HTTP ${response.status}).`);
      error.statusCode = 502;
      throw error;
    }

    const rawResults = await response.json();

    if (!Array.isArray(rawResults)) {
      const error = new Error('Unexpected format received from external geocoding service.');
      error.statusCode = 502;
      throw error;
    }

    // Normalize data according to strict Phase 4 rules
    const normalized = rawResults.map((item) => ({
      placeId: item.place_id,
      osmId: item.osm_id,
      osmType: item.osm_type,
      name: item.name || (item.display_name ? item.display_name.split(',')[0].trim() : ''),
      displayName: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      type: item.type,
      category: item.class,
      boundingBox: item.boundingbox || null,
      source: 'OpenStreetMap Nominatim',
      attribution: OSM_ATTRIBUTION,
    }));

    // Save to cache
    destinationCache.set(normalizedQuery, normalized);

    return normalized;
  })();

  inFlightDestRequests.set(normalizedQuery, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightDestRequests.delete(normalizedQuery);
  }
};

/**
 * Retrieve genuine Points of Interest around coordinates using Overpass API,
 * returning both the normalized POI list and cache metadata.
 *
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} [radius=5000] - Search radius in meters
 * @param {Object} [options] - Optional deadlineAt timestamp in ms
 * @returns {Promise<{places: Array, cached: boolean, stale: boolean}>}
 */
const getNearbyPlacesWithMeta = async (lat, lon, radius = 5000, options = {}) => {
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)},${radius}`;

  // 1. Return fresh cached data if available
  const cached = placesCache.get(cacheKey);
  if (cached) {
    return { places: cached, cached: true, stale: false };
  }

  // 2. Deduplicate simultaneous identical POI requests
  if (inFlightPlacesRequests.has(cacheKey)) {
    return inFlightPlacesRequests.get(cacheKey);
  }

  const deadlineAt = options.deadlineAt || Date.now() + DEFAULT_OVERALL_DEADLINE_MS;

  const requestPromise = (async () => {
    const { south, west, north, east } = computeBoundingBox(lat, lon, radius);

    // Efficient bounding-box Overpass QL supporting nodes, ways, and relations with names
    const buildOverpassQuery = (timeoutSec) =>
      `[out:json][timeout:${timeoutSec}][bbox:${south},${west},${north},${east}];(` +
      `nwr["tourism"~"attraction|viewpoint|museum|gallery|theme_park|zoo"]["name"];` +
      `nwr["historic"~"monument|memorial|castle|ruins|archaeological_site"]["name"];` +
      `nwr["amenity"="place_of_worship"]["name"];` +
      `nwr["leisure"~"park|garden|nature_reserve"]["name"];` +
      `nwr["natural"~"beach|peak|waterfall|cave_entrance"]["name"];` +
      `);out center 80;`;

    // Order endpoints so currently healthy endpoints are tried first; only fall back to
    // cooled-down endpoints if every endpoint is in cooldown and time remains.
    const healthyEndpoints = OVERPASS_ENDPOINTS.filter((ep) => !isEndpointInCooldown(ep));
    const endpointsToTry = healthyEndpoints.length > 0 ? healthyEndpoints : OVERPASS_ENDPOINTS;

    let rawData = null;
    let lastError = null;
    let sawTimeout = false;

    for (let idx = 0; idx < endpointsToTry.length; idx++) {
      const endpoint = endpointsToTry[idx];
      const remainingMs = deadlineAt - Date.now();
      if (remainingMs <= 1200) {
        if (!lastError) {
          lastError = new Error('External points of interest request timed out.');
          lastError.statusCode = 504;
        }
        break;
      }

      const maxForThisEndpoint =
        idx < endpointsToTry.length - 1 ? FIRST_ENDPOINT_FAILOVER_MS : PER_REQUEST_TIMEOUT_MS;
      const requestTimeoutMs = Math.min(maxForThisEndpoint, remainingMs);
      const queryTimeoutSec = Math.max(4, Math.floor(requestTimeoutMs / 1000));
      const overpassQuery = buildOverpassQuery(queryTimeoutSec);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'User-Agent': OVERPASS_USER_AGENT,
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: AbortSignal.timeout(requestTimeoutMs),
        });

        if (response.ok) {
          const parsed = await response.json();
          if (parsed && Array.isArray(parsed.elements)) {
            rawData = parsed;
            endpointCooldowns.delete(endpoint);
            break;
          }
          lastError = new Error('Unexpected data format received from points of interest service.');
          lastError.statusCode = 502;
          setEndpointCooldown(endpoint);
          continue;
        }

        // Handle permanent client errors without retrying across endpoints
        if (response.status === 400) {
          const err = new Error('Invalid points of interest query sent to external service.');
          err.statusCode = 400;
          throw err;
        }

        // Respect rate limiting (HTTP 429) and Retry-After header
        if (response.status === 429) {
          const retryMs = parseRetryAfterMs(response.headers.get('retry-after'));
          setEndpointCooldown(endpoint, retryMs);
          lastError = new Error('External points of interest service is rate-limited. Please try again shortly.');
          lastError.statusCode = 502;
          continue;
        }

        // 5xx or 504 from Overpass
        if (response.status === 504) {
          sawTimeout = true;
        }
        setEndpointCooldown(endpoint);
        lastError = new Error(`External points of interest service error (HTTP ${response.status}).`);
        lastError.statusCode = response.status === 504 ? 504 : 502;
      } catch (err) {
        if (err.statusCode === 400) {
          throw err;
        }
        sawTimeout = true;
        setEndpointCooldown(endpoint);
        lastError = new Error('External points of interest service timeout or network error.');
        lastError.statusCode = 504;
      }
    }

    if (!rawData || !Array.isArray(rawData.elements)) {
      // Fallback ONLY to previously retrieved genuine POIs if available (never fabricate)
      const staleCached = stalePlacesCache.get(cacheKey);
      if (staleCached && staleCached.length > 0) {
        return { places: staleCached, cached: true, stale: true };
      }

      const error =
        lastError || new Error('External points of interest service unavailable.');
      if (!error.statusCode) {
        error.statusCode = sawTimeout ? 504 : 502;
      }
      throw error;
    }

    // Filter to genuine named places within radius and deduplicate by OSM type+id
    const seenKeys = new Set();
    const places = [];

    for (const element of rawData.elements) {
      if (!element.tags || !element.tags.name) continue;
      const elLat = element.lat ?? element.center?.lat;
      const elLon = element.lon ?? element.center?.lon;
      if (typeof elLat !== 'number' || typeof elLon !== 'number') continue;

      const distMeters = haversineDistanceMeters(lat, lon, elLat, elLon);
      if (distMeters > radius) continue;

      const uniqueKey = `${element.type}/${element.id}`;
      if (seenKeys.has(uniqueKey)) continue;
      seenKeys.add(uniqueKey);

      places.push({
        id: uniqueKey,
        osmId: element.id,
        osmType: element.type,
        name: element.tags.name.trim(),
        latitude: elLat,
        longitude: elLon,
        distanceMeters: Math.round(distMeters),
        category: determineCategory(element.tags),
        address: extractAddress(element.tags),
        website: element.tags.website || element.tags['contact:website'] || null,
        source: 'OpenStreetMap Overpass',
        attribution: OSM_ATTRIBUTION,
      });
    }

    // Cache ONLY successful responses (never cache failed requests)
    placesCache.set(cacheKey, places);
    if (places.length > 0) {
      stalePlacesCache.set(cacheKey, places);
    }

    return { places, cached: false, stale: false };
  })();

  inFlightPlacesRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightPlacesRequests.delete(cacheKey);
  }
};

/**
 * Retrieve genuine Points of Interest around coordinates (array return signature).
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} [radius=5000] - Search radius in meters
 * @param {Object} [options] - Optional deadlineAt timestamp in ms
 * @returns {Promise<Array>} Normalized array of genuine POIs
 */
const getNearbyPlaces = async (lat, lon, radius = 5000, options = {}) => {
  const result = await getNearbyPlacesWithMeta(lat, lon, radius, options);
  return result.places;
};

module.exports = {
  searchDestinations,
  getNearbyPlaces,
  getNearbyPlacesWithMeta,
  OSM_ATTRIBUTION,
  haversineDistanceMeters,
};
