import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim();
export const API_BASE_URL = (
  rawApiUrl || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')
).replace(/\/+$/, '');

export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) return null;
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const backendOrigin = API_BASE_URL.replace(/\/api$/, '');
  return `${backendOrigin}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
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
