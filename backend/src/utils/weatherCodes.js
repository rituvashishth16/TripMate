/**
 * Official WMO Weather interpretation codes (WW) used by Open-Meteo.
 * Maps codes to human-readable descriptions.
 * Any unknown code returns strictly 'Unknown'.
 */
const WMO_CODE_MAP = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

/**
 * Convert a WMO weather code to its human-readable description.
 * @param {number} code - WMO weather code
 * @returns {string} Description or 'Unknown'
 */
const getWeatherDescription = (code) => {
  if (code === null || code === undefined || typeof code !== 'number') {
    return 'Unknown';
  }
  return WMO_CODE_MAP[code] || 'Unknown';
};

module.exports = {
  WMO_CODE_MAP,
  getWeatherDescription,
};
