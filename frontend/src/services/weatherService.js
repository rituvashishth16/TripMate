import api from './api';

/**
 * Weather API Service.
 * Retrieves genuine Open-Meteo weather data through the TripMate backend.
 * Never connects directly to third-party endpoints.
 *
 * @param {number} lat - Destination latitude
 * @param {number} lon - Destination longitude
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 */
export const getWeather = async (latOrOptions, lonArg, startDateArg, endDateArg) => {
  let lat, lon, startDate, endDate;

  if (typeof latOrOptions === 'object' && latOrOptions !== null) {
    lat = latOrOptions.lat;
    lon = latOrOptions.lon;
    startDate = latOrOptions.startDate;
    endDate = latOrOptions.endDate;
  } else {
    lat = latOrOptions;
    lon = lonArg;
    startDate = startDateArg;
    endDate = endDateArg;
  }

  const response = await api.get('/weather', {
    params: {
      lat,
      lon,
      startDate,
      endDate,
    },
  });
  return response.data;
};
