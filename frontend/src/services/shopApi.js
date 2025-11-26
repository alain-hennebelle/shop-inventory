import axios from 'axios';
import { getToken } from './auth';

const SHOP_API_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '/shop') || 'http://localhost:8080/api/shop';

const shopApi = axios.create({
  baseURL: SHOP_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - token optional for shop
shopApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log(`[Shop API Request] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
shopApi.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected error occurred';
    if (error.response) {
      errorMessage = error.response.data?.message || `Error (${error.response.status})`;
    } else if (error.code === 'ERR_NETWORK') {
      errorMessage = 'Unable to connect to server';
    }
    error.userMessage = errorMessage;
    return Promise.reject(error);
  }
);

export const getProducts = async (params = {}) => {
  const { page = 0, size = 12, sortBy = 'name', sortDir = 'asc' } = params;
  const response = await shopApi.get('/products', {
    params: { page, size, sortBy, sortDir }
  });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await shopApi.get(`/products/${id}`);
  return response.data;
};

export const getProductsByCategory = async (category, params = {}) => {
  const { page = 0, size = 12, sortBy = 'name', sortDir = 'asc' } = params;
  const response = await shopApi.get(`/products/category/${encodeURIComponent(category)}`, {
    params: { page, size, sortBy, sortDir }
  });
  return response.data;
};

export const searchProducts = async (query, params = {}) => {
  const { page = 0, size = 12, sortBy = 'name', sortDir = 'asc' } = params;
  const response = await shopApi.get('/products/search', {
    params: { q: query, page, size, sortBy, sortDir }
  });
  return response.data;
};

export const getCategories = async () => {
  const response = await shopApi.get('/categories');
  return response.data;
};

export default shopApi;
