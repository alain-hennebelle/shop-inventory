import axios from 'axios';
import { getToken } from './auth';

const ORDER_API_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '/orders') || 'http://localhost:8080/api/orders';

const orderApi = axios.create({
  baseURL: ORDER_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
orderApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log(`[Order API Request] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
orderApi.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected error occurred';
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        errorMessage = 'Please login to continue';
        window.dispatchEvent(new CustomEvent('unauthorized'));
      } else {
        errorMessage = error.response.data?.message || `Error (${status})`;
      }
    } else if (error.code === 'ERR_NETWORK') {
      errorMessage = 'Unable to connect to server';
    }
    error.userMessage = errorMessage;
    return Promise.reject(error);
  }
);

export const checkout = async (checkoutData) => {
  const response = await orderApi.post('/checkout', checkoutData);
  return response.data;
};

export const getOrders = async () => {
  const response = await orderApi.get('');
  return response.data;
};

export const getOrdersPaginated = async (page = 0, size = 10) => {
  const response = await orderApi.get('/paginated', { params: { page, size } });
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await orderApi.get(`/${id}`);
  return response.data;
};

export const getOrderByNumber = async (orderNumber) => {
  const response = await orderApi.get(`/order-number/${orderNumber}`);
  return response.data;
};

// Admin endpoints
export const getAllOrders = async (page = 0, size = 10, status = null) => {
  const params = { page, size };
  if (status) params.status = status;
  const response = await orderApi.get('/admin/all', { params });
  return response.data;
};

export const getOrderByIdAdmin = async (id) => {
  const response = await orderApi.get(`/admin/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await orderApi.put(`/admin/${id}/status`, { status });
  return response.data;
};

export default orderApi;
