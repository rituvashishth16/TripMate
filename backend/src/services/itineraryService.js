const mongoose = require('mongoose');
const Trip = require('../models/Trip');
const Itinerary = require('../models/Itinerary');
const destinationService = require('./destinationService');
const weatherService = require('./weatherService');

/**
 * Trip planning heuristics constants (Documented, not official tourism guidelines).
 */
const MAX_ITEMS_PER_DAY = 3;
const OVERALL_GENERATION_DEADLINE_MS = 26000;
const EXPANSION_RADII_METERS = [15000, 25000];

const SUGGESTED_TIME_SLOTS = [
  { slot: 'Morning', startTime: '09:00', endTime: '11:00' },
  { slot: 'Afternoon', startTime: '12:00', endTime: '14:00' },
  { slot: 'Evening', startTime: '16:00', endTime: '18:00' },
];

// Prevent concurrent duplicate itinerary generation for the same user & trip
const inFlightGenerations = new Map();

/**
 * Format a Date object to YYYY-MM-DD using UTC to avoid timezone shifts.
 */
const formatDateToUTCString = (dateInput) => {
  const d = new Date(dateInput);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Generate inclusive daily calendar dates between start and end date.
 */
const generateDateRange = (startDate, endDate) => {
  const dates = [];
  const current = new Date(startDate);
  const stop = new Date(endDate);

  current.setUTCHours(0, 0, 0, 0);
  stop.setUTCHours(0, 0, 0, 0);

  while (current <= stop) {
    dates.push(formatDateToUTCString(current));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return dates;
};

/**
 * Helper to identify whether a category is primarily outdoor / nature-based.
 */
const isOutdoorCategory = (category = '') => {
  const cat = category.toLowerCase();
  return (
    cat.includes('natural') ||
    cat.includes('viewpoint') ||
    cat.includes('beach') ||
    cat.includes('waterfall') ||
    cat.includes('park') ||
    cat.includes('garden') ||
    cat.includes('nature_reserve')
  );
};

/**
 * Helper to identify whether a category is indoor or cultural / weather-resilient.
 */
const isIndoorOrCulturalCategory = (category = '') => {
  const cat = category.toLowerCase();
  return (
    cat.includes('museum') ||
    cat.includes('gallery') ||
    cat.includes('place_of_worship') ||
    cat.includes('monument') ||
    cat.includes('historic') ||
    cat.includes('castle') ||
    cat.includes('ruins')
  );
};

/**
 * Check if a daily weather context indicates adverse weather (rain / storm).
 * Documented rule: weather codes 51-67, 80-82, 95-99 or precipitation > 1.0mm.
 */
const isAdverseWeather = (weather) => {
  if (!weather) return false;
  const adverseCodes = [51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];
  if (weather.weatherCode !== null && adverseCodes.includes(weather.weatherCode)) {
    return true;
  }
  if (weather.precipitationSum !== null && weather.precipitationSum > 1.0) {
    return true;
  }
  return false;
};

/**
 * Deterministic relevance score for genuine OSM POIs.
 * Prioritizes major tourist/historic/natural landmarks, metadata richness, and proximity.
 */
const scorePlace = (place, centerLat, centerLon) => {
  const cat = (place.category || '').toLowerCase();
  let score = 2;

  if (
    cat.startsWith('tourism.attraction') ||
    cat.startsWith('tourism.museum') ||
    cat.startsWith('tourism.viewpoint') ||
    cat.startsWith('tourism.gallery')
  ) {
    score = 10;
  } else if (cat.startsWith('historic.')) {
    score = 9;
  } else if (
    cat.startsWith('natural.waterfall') ||
    cat.startsWith('natural.peak') ||
    cat.startsWith('natural.beach') ||
    cat.startsWith('natural.cave_entrance')
  ) {
    score = 8;
  } else if (
    cat.startsWith('leisure.nature_reserve') ||
    cat.startsWith('leisure.garden') ||
    cat.startsWith('leisure.park') ||
    cat.startsWith('tourism.')
  ) {
    score = 6;
  } else if (cat.startsWith('amenity.place_of_worship')) {
    score = 4;
  }

  if (place.website) score += 2;
  if (place.address) score += 1;

  const distMeters =
    typeof place.distanceMeters === 'number'
      ? place.distanceMeters
      : destinationService.haversineDistanceMeters(centerLat, centerLon, place.latitude, place.longitude);
  const distKm = distMeters / 1000;
  score += Math.max(0, 3 - distKm * 0.15);

  return score;
};

/**
 * Filter raw OSM places to valid, unique genuine POIs and rank deterministically.
 */
const filterAndDedupePlaces = (rawPlaces) => {
  const validPlaces = [];
  const seenOsmIds = new Set();
  const seenNames = new Set();

  for (const place of rawPlaces) {
    if (!place.name || place.name.trim() === '') continue;
    if (typeof place.latitude !== 'number' || isNaN(place.latitude) || place.latitude < -90 || place.latitude > 90) continue;
    if (typeof place.longitude !== 'number' || isNaN(place.longitude) || place.longitude < -180 || place.longitude > 180) continue;

    const normalizedName = place.name.trim().toLowerCase();
    if (place.osmId && seenOsmIds.has(place.osmId)) continue;
    if (seenNames.has(normalizedName)) continue;

    if (place.osmId) seenOsmIds.add(place.osmId);
    seenNames.add(normalizedName);
    validPlaces.push(place);
  }

  return validPlaces;
};

/**
 * Deterministic Itinerary Generation.
 *
 * Algorithm details:
 * 1. Validates Trip ownership and existence, and deduplicates concurrent generation calls.
 * 2. Resolves destination coordinates dynamically via Nominatim geocoding.
 * 3. Fetches genuine POIs (with bounded progressive radius expansion if sparse) and weather in parallel.
 * 4. Filters unusable POIs and deduplicates by osmId and normalized name.
 * 5. Ranks POIs deterministically by category relevance, metadata richness, and proximity.
 * 6. Distributes available POIs evenly across all trip days (avoiding early-day exhaustion).
 * 7. Applies weather-aware indoor/outdoor preference, category diversity, and geographic proximity per day.
 * 8. Upserts the itinerary only after generation succeeds (preserving existing valid itinerary on failure).
 *
 * @param {string} userId - Authenticated user ID
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} Generated Itinerary document
 */
const runItineraryGeneration = async (userId, tripId) => {
  const deadlineAt = Date.now() + OVERALL_GENERATION_DEADLINE_MS;

  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    const error = new Error('Invalid trip ID format.');
    error.statusCode = 404;
    throw error;
  }

  // 1. Verify trip exists and belongs to authenticated user
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const error = new Error('Trip not found.');
    error.statusCode = 404;
    throw error;
  }

  const startDateStr = formatDateToUTCString(trip.startDate);
  const endDateStr = formatDateToUTCString(trip.endDate);
  const dates = generateDateRange(trip.startDate, trip.endDate);
  const totalDays = dates.length;

  if (totalDays === 0) {
    const error = new Error('Invalid trip date range: duration cannot be zero.');
    error.statusCode = 400;
    throw error;
  }

  // 2. Resolve destination coordinates dynamically using Nominatim geocoding
  const destinations = await destinationService.searchDestinations(trip.destination, {
    timeoutMs: Math.min(8000, Math.max(3000, deadlineAt - Date.now())),
  });
  if (!destinations || destinations.length === 0) {
    const error = new Error(`Could not resolve coordinates for destination: "${trip.destination}".`);
    error.statusCode = 400;
    throw error;
  }

  const primaryDest = destinations[0];
  const { latitude, longitude } = primaryDest;

  // 3. Retrieve initial POIs (5km) and Weather in parallel within overall deadline
  const [placesResult, weatherResult] = await Promise.allSettled([
    destinationService.getNearbyPlaces(latitude, longitude, 5000, { deadlineAt }),
    weatherService.getWeatherForecast(latitude, longitude, startDateStr, endDateStr, {
      timeoutMs: Math.min(8000, Math.max(3000, deadlineAt - Date.now())),
    }),
  ]);

  if (placesResult.status === 'rejected') {
    throw placesResult.reason;
  }

  let combinedRawPlaces = Array.isArray(placesResult.value) ? [...placesResult.value] : [];
  let validPlaces = filterAndDedupePlaces(combinedRawPlaces);

  // 4. Bounded progressive radius expansion if initial POIs are insufficient
  const targetMinPois = Math.min(totalDays * MAX_ITEMS_PER_DAY, 12);
  for (const expandRadius of EXPANSION_RADII_METERS) {
    if (validPlaces.length >= targetMinPois) break;
    if (deadlineAt - Date.now() < 6000) break;

    try {
      const morePlaces = await destinationService.getNearbyPlaces(latitude, longitude, expandRadius, {
        deadlineAt,
      });
      if (Array.isArray(morePlaces) && morePlaces.length > 0) {
        combinedRawPlaces = combinedRawPlaces.concat(morePlaces);
        validPlaces = filterAndDedupePlaces(combinedRawPlaces);
      }
    } catch (err) {
      // If we already retrieved some genuine POIs, do not fail generation due to expansion timeout
      if (validPlaces.length > 0) {
        break;
      }
      throw err;
    }
  }

  // Deterministic relevance ranking with osmId tie-breaker
  validPlaces.sort((a, b) => {
    const scoreDiff = scorePlace(b, latitude, longitude) - scorePlace(a, latitude, longitude);
    if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
    return (a.osmId || 0) - (b.osmId || 0);
  });

  // 5. Weather lookup map (weather failure never blocks itinerary generation)
  const weatherData = weatherResult.status === 'fulfilled' ? weatherResult.value : null;
  const weatherByDate = new Map();
  if (weatherData && Array.isArray(weatherData.daily)) {
    for (const dayForecast of weatherData.daily) {
      weatherByDate.set(dayForecast.date, dayForecast);
    }
  }

  // 6. Balanced allocation across all trip days so later days are not starved
  const remainingPool = validPlaces.map((place, rankIdx) => ({ place, rankIdx }));
  const totalAllocatable = Math.min(remainingPool.length, totalDays * MAX_ITEMS_PER_DAY);
  const basePerDay = Math.floor(totalAllocatable / totalDays);
  const remainder = totalAllocatable % totalDays;

  const pickBestCandidate = (dayWeather, slotIndex, usedCategoriesOnDay, lastSelectedPlace) => {
    if (remainingPool.length === 0) return null;

    const isBadWeather = isAdverseWeather(dayWeather);
    let bestPoolIdx = 0;
    let bestCandidateScore = -Infinity;

    for (let i = 0; i < remainingPool.length; i++) {
      const { place, rankIdx } = remainingPool[i];
      // Base score preserves overall relevance ranking (normalized descending)
      let candidateScore = (remainingPool.length - rankIdx) * 0.5;

      // Weather-aware preference
      const indoor = isIndoorOrCulturalCategory(place.category);
      const outdoor = isOutdoorCategory(place.category);
      if (isBadWeather) {
        if (indoor) candidateScore += 25;
        else if (!outdoor) candidateScore += 12;
      } else {
        if (slotIndex < 2 && outdoor) candidateScore += 18;
        else if (slotIndex === 2 && indoor) candidateScore += 12;
        else if (!place.category.startsWith('amenity.place_of_worship')) candidateScore += 6;
      }

      // Category diversity within the same day
      const broadCategory = (place.category || 'place').split('.')[0];
      if (!usedCategoriesOnDay.has(place.category)) {
        candidateScore += 14;
      } else if (!usedCategoriesOnDay.has(broadCategory)) {
        candidateScore += 6;
      } else {
        candidateScore -= 12;
      }

      // Geographic clustering: prefer POIs close to the previous stop on the same day
      if (lastSelectedPlace) {
        const hopMeters = destinationService.haversineDistanceMeters(
          lastSelectedPlace.latitude,
          lastSelectedPlace.longitude,
          place.latitude,
          place.longitude
        );
        candidateScore -= Math.min(hopMeters / 500, 15);
      }

      if (candidateScore > bestCandidateScore) {
        bestCandidateScore = candidateScore;
        bestPoolIdx = i;
      }
    }

    const [chosen] = remainingPool.splice(bestPoolIdx, 1);
    return chosen.place;
  };

  // 7. Assemble itinerary days sequentially with balanced per-day targets
  const days = [];

  for (let d = 0; d < totalDays; d++) {
    const dateStr = dates[d];
    const dayNumber = d + 1;
    const dayWeather = weatherByDate.get(dateStr) || null;
    const targetForDay = Math.min(MAX_ITEMS_PER_DAY, basePerDay + (d < remainder ? 1 : 0));

    const weatherContext = dayWeather
      ? {
          date: dayWeather.date,
          weatherCode: dayWeather.weatherCode,
          description: dayWeather.description,
          temperatureMax: dayWeather.temperatureMax,
          temperatureMin: dayWeather.temperatureMin,
          precipitationSum: dayWeather.precipitationSum,
          precipitationProbabilityMax: dayWeather.precipitationProbabilityMax,
          windSpeedMax: dayWeather.windSpeedMax,
        }
      : null;

    const dayItems = [];
    const usedCategoriesOnDay = new Set();
    let lastSelectedPlace = null;

    for (let slot = 0; slot < targetForDay; slot++) {
      const place = pickBestCandidate(dayWeather, slot, usedCategoriesOnDay, lastSelectedPlace);
      if (!place) {
        break;
      }

      usedCategoriesOnDay.add(place.category);
      usedCategoriesOnDay.add((place.category || 'place').split('.')[0]);
      lastSelectedPlace = place;

      const slotTime = SUGGESTED_TIME_SLOTS[slot];
      dayItems.push({
        placeId: place.id || String(place.osmId),
        osmId: place.osmId,
        placeName: place.name,
        category: place.category || 'place',
        latitude: place.latitude,
        longitude: place.longitude,
        suggestedStartTime: slotTime.startTime,
        suggestedEndTime: slotTime.endTime,
        weatherContext: weatherContext ? weatherContext.description : null,
        source: 'OpenStreetMap Overpass',
      });
    }

    days.push({
      dayNumber,
      date: dateStr,
      weatherContext,
      items: dayItems,
    });
  }

  // 8. Save or update the itinerary document in MongoDB Atlas (prevents duplicate documents)
  const itinerary = await Itinerary.findOneAndUpdate(
    { tripId, userId },
    { tripId, userId, days },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );

  return itinerary;
};

/**
 * Generate or regenerate a deterministic itinerary with concurrent duplicate protection.
 */
const generateItinerary = async (userId, tripId) => {
  const key = `${String(userId)}:${String(tripId)}`;
  if (inFlightGenerations.has(key)) {
    return inFlightGenerations.get(key);
  }

  const generationPromise = runItineraryGeneration(userId, tripId);
  inFlightGenerations.set(key, generationPromise);
  try {
    return await generationPromise;
  } finally {
    inFlightGenerations.delete(key);
  }
};

/**
 * Retrieve the itinerary for a trip, strictly enforcing user ownership.
 */
const getItinerary = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return null;
  }

  // Ensure trip belongs to user
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return null;
  }

  return await Itinerary.findOne({ tripId, userId });
};

/**
 * Delete the itinerary for a trip, strictly enforcing user ownership.
 */
const deleteItinerary = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return false;
  }

  // Ensure trip belongs to user
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return false;
  }

  const result = await Itinerary.deleteOne({ tripId, userId });
  return result.deletedCount === 1;
};

module.exports = {
  generateItinerary,
  getItinerary,
  deleteItinerary,
  MAX_ITEMS_PER_DAY,
  SUGGESTED_TIME_SLOTS,
};
