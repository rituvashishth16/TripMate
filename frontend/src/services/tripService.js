import api from './api';

/**
 * Trip API Service.
 * Makes real API requests to backend /api/trips endpoints.
 */

/**
 * Create a new trip.
 * @param {Object} tripData - { destination, startDate, endDate, travelers, currency, budget, status, notes }
 */
export const createTrip = async (tripData) => {
  const response = await api.post('/trips', tripData);
  return response.data;
};

/**
 * Get all trips for the authenticated user.
 */
export const getTrips = async () => {
  const response = await api.get('/trips');
  return response.data;
};

/**
 * Get a single trip by ID.
 * @param {string} id - Trip ID
 */
export const getTripById = async (id) => {
  const response = await api.get(`/trips/${id}`);
  return response.data;
};

/**
 * Update an existing trip.
 * @param {string} id - Trip ID
 * @param {Object} updateData - Updated trip fields
 */
export const updateTrip = async (id, updateData) => {
  const response = await api.put(`/trips/${id}`, updateData);
  return response.data;
};

/**
 * Delete a trip.
 * @param {string} id - Trip ID
 */
export const deleteTrip = async (id) => {
  const response = await api.delete(`/trips/${id}`);
  return response.data;
};
