import axios from 'axios';
import { getToken } from './auth';

const ADDRESS_API_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '/addresses') || 'http://localhost:8080/api/addresses';

const addressApi = axios.create({
  baseURL: ADDRESS_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
addressApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log(`[Address API Request] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
addressApi.interceptors.response.use(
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

export const getAddresses = async () => {
  const response = await addressApi.get('');
  return response.data;
};

export const getAddressById = async (id) => {
  const response = await addressApi.get(`/${id}`);
  return response.data;
};

export const addAddress = async (addressData) => {
  const response = await addressApi.post('', addressData);
  return response.data;
};

export const updateAddress = async (id, addressData) => {
  const response = await addressApi.put(`/${id}`, addressData);
  return response.data;
};

export const deleteAddress = async (id) => {
  await addressApi.delete(`/${id}`);
};

export const setDefaultAddress = async (id) => {
  const response = await addressApi.put(`/${id}/default`);
  return response.data;
};

export default addressApi;
