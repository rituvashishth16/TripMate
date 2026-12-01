import api from './api';

/**
 * Expense API Service.
 * Makes real API requests to backend /api/trips/:tripId/expenses endpoints.
 */

/**
 * Create a new expense for a trip.
 * @param {string} tripId - Target Trip ID
 * @param {Object} expenseData - { category, amount, currency, description, expenseDate }
 */
export const createExpense = async (tripId, expenseData) => {
  const response = await api.post(`/trips/${tripId}/expenses`, expenseData);
  return response.data;
};

/**
 * Get all expenses for a trip.
 * @param {string} tripId - Target Trip ID
 */
export const getExpenses = async (tripId) => {
  const response = await api.get(`/trips/${tripId}/expenses`);
  return response.data;
};

/**
 * Get a single expense by ID.
 * @param {string} tripId - Target Trip ID
 * @param {string} expenseId - Target Expense ID
 */
export const getExpenseById = async (tripId, expenseId) => {
  const response = await api.get(`/trips/${tripId}/expenses/${expenseId}`);
  return response.data;
};

/**
 * Update an existing expense.
 * @param {string} tripId - Target Trip ID
 * @param {string} expenseId - Target Expense ID
 * @param {Object} updateData - Updated fields
 */
export const updateExpense = async (tripId, expenseId, updateData) => {
  const response = await api.put(`/trips/${tripId}/expenses/${expenseId}`, updateData);
  return response.data;
};

/**
 * Delete an expense.
 * @param {string} tripId - Target Trip ID
 * @param {string} expenseId - Target Expense ID
 */
export const deleteExpense = async (tripId, expenseId) => {
  const response = await api.delete(`/trips/${tripId}/expenses/${expenseId}`);
  return response.data;
};

/**
 * Get expense summary and budget vs actual analytics for a trip.
 * @param {string} tripId - Target Trip ID
 */
export const getExpenseSummary = async (tripId) => {
  const response = await api.get(`/trips/${tripId}/expenses/summary`);
  return response.data;
};
