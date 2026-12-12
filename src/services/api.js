import axios from 'axios';

const DEFAULT_PROD_API_URL = 'https://shopping-assistant-backend-1.onrender.com';
const RAW_API_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  DEFAULT_PROD_API_URL
)
  .trim()
  .replace(/\/+$/, '');

export const API_URL = RAW_API_URL.replace(/\/api$/i, '');
export const API_BASE_URL = `${API_URL}/api`;
const BACKEND_ORIGIN = API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartshop_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const code = error.response?.data?.errorCode;
      if (code === 'TOKEN_EXPIRED' || code === 'INVALID_TOKEN' || code === 'ACCOUNT_UNAVAILABLE') {
        localStorage.removeItem('smartshop_token');
        localStorage.removeItem('smartshop_user');
      }
    }
    return Promise.reject(error);
  }
);

export const resolveAssetUrl = (path) => {
  if (!path) {
    return 'https://via.placeholder.com/400x300?text=SmartShop+AI';
  }
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;
