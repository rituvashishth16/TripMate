import api from './api';

/**
 * Register a new user account.
 * @param {Object} userData - { name, email, password, currency, bio }
 */
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

/**
 * Log in with existing credentials.
 * @param {Object} credentials - { email, password }
 */
export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

/**
 * Retrieve current user profile using stored JWT token.
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Update authenticated user profile.
 * @param {Object} profileData - { name, email, phone, preferredCurrency }
 */
export const updateProfile = async (profileData) => {
  const response = await api.put('/auth/profile', profileData);
  return response.data;
};

/**
 * Upload profile photo for authenticated user.
 * @param {FormData} formData - multipart form data with 'photo' field
 */
export const uploadProfilePhoto = async (formData) => {
  const response = await api.post('/auth/profile/photo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

