import axios from 'axios';
import { getToken } from './auth';

const CART_API_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '/cart') || 'http://localhost:8080/api/cart';

// Session ID management for guest carts
const SESSION_ID_KEY = 'cart_session_id';

export const getSessionId = () => {
  let sessionId = localStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
};

export const clearSessionId = () => {
  localStorage.removeItem(SESSION_ID_KEY);
};

const cartApi = axios.create({
  baseURL: CART_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
cartApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Always include session ID for guest cart support
    config.headers['X-Session-Id'] = getSessionId();

    if (import.meta.env.DEV) {
      console.log(`[Cart API Request] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
cartApi.interceptors.response.use(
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

export const getCart = async () => {
  const response = await cartApi.get('');
  return response.data;
};

export const addToCart = async (productId, quantity = 1) => {
  const response = await cartApi.post('/add', { productId, quantity });
  return response.data;
};

export const updateCartItem = async (itemId, quantity) => {
  const response = await cartApi.put(`/items/${itemId}`, { quantity });
  return response.data;
};

export const removeCartItem = async (itemId) => {
  const response = await cartApi.delete(`/items/${itemId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await cartApi.delete('/clear');
  return response.data;
};

export const mergeCart = async () => {
  const response = await cartApi.post('/merge');
  return response.data;
};

export const getCartCount = async () => {
  const response = await cartApi.get('/count');
  return response.data.count;
};

export default cartApi;
