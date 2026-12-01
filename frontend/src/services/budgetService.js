import api from './api';

/**
 * Budget API Service.
 * Makes real API requests to backend /api/trips/:tripId/budget-estimate endpoints.
 */

/**
 * Get transparent heuristic budget estimate for a trip.
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} API response containing budget estimate and methodology
 */
export const getBudgetEstimate = async (tripId) => {
  const response = await api.get(`/trips/${tripId}/budget-estimate`);
  return response.data;
};
