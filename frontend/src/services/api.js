import axios from 'axios';
import { getToken } from './auth';

// Use environment variable for API base URL, with fallback for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/inventory';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor for JWT token injection and logging
api.interceptors.request.use(
  (config) => {
    // Inject JWT token into Authorization header
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method.toUpperCase()} ${response.config.url} - Status: ${response.status}`);
    }
    return response;
  },
  (error) => {
    // Enhanced error handling with specific messages
    let errorMessage = 'An unexpected error occurred';

    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout - server took too long to respond';
    } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      errorMessage = 'Network error - unable to connect to server. Please ensure the backend is running on http://localhost:8080';
    } else if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      if (status === 404) {
        errorMessage = error.response.data?.message || 'Resource not found';
      } else if (status === 400) {
        errorMessage = error.response.data?.message || 'Invalid request';
      } else if (status === 500) {
        errorMessage = error.response.data?.message || 'Server error';
      } else if (status === 403) {
        errorMessage = 'Access forbidden - insufficient permissions';
      } else if (status === 401) {
        errorMessage = 'Session expired. Please login again.';
        // Note: Auto-logout will be handled by AuthContext via window event
        // Dispatch custom event for auth context to handle
        window.dispatchEvent(new CustomEvent('unauthorized'));
      } else {
        errorMessage = error.response.data?.message || `Server error (${status})`;
      }
    } else if (error.request) {
      // Request made but no response received
      errorMessage = 'No response from server - please check if the backend is running';
    }

    // Log full error in development
    if (import.meta.env.DEV) {
      console.error('[API Error]', {
        message: errorMessage,
        code: error.code,
        status: error.response?.status,
        url: error.config?.url,
        fullError: error,
      });
    }

    // Attach user-friendly message to error
    error.userMessage = errorMessage;
    return Promise.reject(error);
  }
);

// GET OPERATIONS

export const getAllItems = async () => {
  const response = await api.get('');
  return response.data;
};

export const getItemById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data;
};

export const getItemBySku = async (sku) => {
  const response = await api.get(`/sku/${sku}`);
  return response.data;
};

export const getItemsByCategory = async (category) => {
  const response = await api.get(`/category/${category}`);
  return response.data;
};

export const getItemsBySupplier = async (supplier) => {
  const response = await api.get(`/supplier/${supplier}`);
  return response.data;
};

export const getLowStockItems = async () => {
  const response = await api.get('/low-stock');
  return response.data;
};

export const getOutOfStockItems = async () => {
  const response = await api.get('/out-of-stock');
  return response.data;
};

export const searchItemsByName = async (name) => {
  const response = await api.get(`/search?name=${encodeURIComponent(name)}`);
  return response.data;
};

export const getTotalItemCount = async () => {
  const response = await api.get('/count');
  return response.data;
};

// POST OPERATIONS

export const createItem = async (itemData) => {
  const response = await api.post('', itemData);
  return response.data;
};

// PUT OPERATIONS

export const updateItem = async (id, itemData) => {
  const response = await api.put(`/${id}`, itemData);
  return response.data;
};

// PATCH OPERATIONS

export const updateItemQuantity = async (id, quantity) => {
  const response = await api.patch(`/${id}/quantity`, { quantity });
  return response.data;
};

// DELETE OPERATIONS

export const deleteItem = async (id) => {
  await api.delete(`/${id}`);
};

export default api;
