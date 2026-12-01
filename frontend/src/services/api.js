import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Bearer token to authenticated requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tripmate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
