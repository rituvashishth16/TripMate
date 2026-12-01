import api from './api';

/**
 * Itinerary API Service.
 * Makes real API requests to backend /api/trips/:tripId/itinerary endpoints.
 */

/**
 * Generate or regenerate an automatic itinerary for a trip.
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} API response containing generated itinerary
 */
export const generateItinerary = async (tripId) => {
  const response = await api.post(`/trips/${tripId}/itinerary/generate`);
  return response.data;
};

/**
 * Retrieve the generated itinerary for a trip.
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} API response containing itinerary
 */
export const getItinerary = async (tripId) => {
  const response = await api.get(`/trips/${tripId}/itinerary`);
  return response.data;
};

/**
 * Delete the itinerary associated with a trip.
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} API response confirming deletion
 */
export const deleteItinerary = async (tripId) => {
  const response = await api.delete(`/trips/${tripId}/itinerary`);
  return response.data;
};
