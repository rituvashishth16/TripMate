import api from './api';

/**
 * Destination & Places API Service.
 * Connects to backend /api/destinations real geographic data endpoints.
 */

/**
 * Search destinations using Nominatim geocoding via backend.
 * @param {string} query - Destination query string (e.g. "Rishikesh, India")
 */
export const searchDestination = async (query) => {
  const response = await api.get(`/destinations/search?q=${encodeURIComponent(query)}`);
  return response.data;
};

export const searchDestinations = searchDestination;

/**
 * Retrieve genuine Points of Interest around coordinates via backend Overpass service.
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} [radius=5000] - Search radius in meters
 */
export const getPlaces = async (lat, lon, radius = 5000) => {
  const response = await api.get(`/destinations/places?lat=${lat}&lon=${lon}&radius=${radius}`);
  return response.data;
};

export const getNearbyPlaces = getPlaces;
