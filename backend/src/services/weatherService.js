const { weatherCache } = require('../utils/cache');
const { getWeatherDescription } = require('../utils/weatherCodes');

const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const WEATHER_ATTRIBUTION = 'Weather data by Open-Meteo.com';
const inFlightWeatherRequests = new Map();

/**
 * Fetch and normalize weather forecast from Open-Meteo.
 * @param {number} lat - Latitude (-90 to 90)
 * @param {number} lon - Longitude (-180 to 180)
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @param {Object} [options] - Optional timeoutMs
 * @returns {Promise<Object>} Normalized weather response
 */
const getWeatherForecast = async (lat, lon, startDate, endDate, options = {}) => {
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)},${startDate},${endDate}`;

  // Check in-memory cache
  const cached = weatherCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (inFlightWeatherRequests.has(cacheKey)) {
    return inFlightWeatherRequests.get(cacheKey);
  }

  const timeoutMs = Math.max(2000, Math.min(options.timeoutMs || 10000, 12000));

  const requestPromise = (async () => {
    // Construct query to Open-Meteo
    const queryParams = new URLSearchParams({
      latitude: lat.toString(),
      longitude: lon.toString(),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_sum',
        'precipitation_probability_max',
        'wind_speed_10m_max',
      ].join(','),
      start_date: startDate,
      end_date: endDate,
      timezone: 'auto',
    });

    const url = `${OPEN_METEO_BASE_URL}?${queryParams.toString()}`;

    let response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'TripMate-Travel-Planner/1.0 (contact: support@tripmate.local)',
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const error = new Error('External weather service timeout or network error.');
      error.statusCode = 504;
      throw error;
    }

    const data = await response.json();

    // Handle Open-Meteo error payloads (e.g. date out of range)
    if (data.error) {
      const message = data.reason || 'Weather forecast is unavailable for the requested parameters.';
      const error = new Error(message);
      error.statusCode = 400;
      throw error;
    }

    if (!response.ok) {
      const error = new Error(`External weather service error (HTTP ${response.status}).`);
      error.statusCode = 502;
      throw error;
    }

    if (!data.daily || !Array.isArray(data.daily.time)) {
      const error = new Error('Unexpected data format received from external weather service.');
      error.statusCode = 502;
      throw error;
    }

    // Normalize daily forecast array
    const daily = data.daily.time.map((dateStr, idx) => {
      const weatherCode = data.daily.weather_code ? data.daily.weather_code[idx] : null;

      return {
        date: dateStr,
        weatherCode,
        description: getWeatherDescription(weatherCode),
        temperatureMax: data.daily.temperature_2m_max ? data.daily.temperature_2m_max[idx] : null,
        temperatureMin: data.daily.temperature_2m_min ? data.daily.temperature_2m_min[idx] : null,
        precipitationSum: data.daily.precipitation_sum ? data.daily.precipitation_sum[idx] : null,
        precipitationProbabilityMax:
          data.daily.precipitation_probability_max && data.daily.precipitation_probability_max[idx] !== undefined
            ? data.daily.precipitation_probability_max[idx]
            : null,
        windSpeedMax:
          data.daily.wind_speed_10m_max && data.daily.wind_speed_10m_max[idx] !== undefined
            ? data.daily.wind_speed_10m_max[idx]
            : null,
      };
    });

    const result = {
      location: {
        latitude: data.latitude,
        longitude: data.longitude,
      },
      dateRange: {
        startDate,
        endDate,
      },
      daily,
      source: 'Open-Meteo',
      attribution: WEATHER_ATTRIBUTION,
    };

    // Cache response in memory
    weatherCache.set(cacheKey, result);

    return result;
  })();

  inFlightWeatherRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightWeatherRequests.delete(cacheKey);
  }
};

module.exports = {
  getWeatherForecast,
  WEATHER_ATTRIBUTION,
};
