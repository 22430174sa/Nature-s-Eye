import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://nature-s-eye-production.up.railway.app';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach the JWT token to every request for RBAC
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
