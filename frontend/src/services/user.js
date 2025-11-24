import axios from 'axios';
import { getToken } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '') || 'http://localhost:8080/api';
const USER_API_URL = `${API_BASE_URL}/users`;

// Create axios instance with auth header
const createAuthAxios = () => {
  const instance = axios.create({
    baseURL: USER_API_URL,
    headers: {
      'Content-Type': 'application/json'
    }
  });

  // Add auth token to requests
  instance.interceptors.request.use(
    (config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  return instance;
};

// ==================== User Management API Methods ====================

/**
 * Get all users (ADMIN only)
 * @returns {Promise<Array>} Array of users
 */
export const getAllUsers = async () => {
  try {
    const api = createAuthAxios();
    const response = await api.get('/');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch users' };
  }
};

/**
 * Get user by ID
 * @param {number} id - User ID
 * @returns {Promise<object>} User object
 */
export const getUserById = async (id) => {
  try {
    const api = createAuthAxios();
    const response = await api.get(`/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch user' };
  }
};

/**
 * Get user by username
 * @param {string} username - Username
 * @returns {Promise<object>} User object
 */
export const getUserByUsername = async (username) => {
  try {
    const api = createAuthAxios();
    const response = await api.get(`/username/${username}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch user' };
  }
};

/**
 * Delete user by ID (ADMIN only)
 * @param {number} id - User ID
 * @returns {Promise<void>}
 */
export const deleteUser = async (id) => {
  try {
    const api = createAuthAxios();
    await api.delete(`/${id}`);
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete user' };
  }
};

/**
 * Change password (requires current password validation on backend)
 * Note: This endpoint may need to be implemented on the backend
 * @param {object} passwordData - {currentPassword, newPassword}
 * @returns {Promise<object>} Response message
 */
export const changePassword = async (passwordData) => {
  try {
    const api = createAuthAxios();
    const response = await api.post('/change-password', passwordData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to change password' };
  }
};

/**
 * Update email (triggers re-verification)
 * Note: This endpoint may need to be implemented on the backend
 * @param {string} newEmail - New email address
 * @returns {Promise<object>} Response message
 */
export const updateEmail = async (newEmail) => {
  try {
    const api = createAuthAxios();
    const response = await api.put('/update-email', { email: newEmail });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update email' };
  }
};

/**
 * Get current user's profile
 * @returns {Promise<object>} User profile
 */
export const getCurrentUserProfile = async () => {
  try {
    const api = createAuthAxios();
    const response = await api.get('/profile');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch profile' };
  }
};

export default {
  getAllUsers,
  getUserById,
  getUserByUsername,
  deleteUser,
  changePassword,
  updateEmail,
  getCurrentUserProfile
};
