import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/inventory', '') || 'http://localhost:8080/api';
const AUTH_API_URL = `${API_BASE_URL}/auth`;

// Token storage keys
const TOKEN_KEY = 'jwt_token';
const TOKEN_EXPIRY_KEY = 'jwt_token_expiry';
const USER_KEY = 'user_info';

// ==================== Token Management ====================

/**
 * Store JWT token and expiration in localStorage
 * @param {string} token - JWT token
 * @param {number} expiresIn - Expiration time in milliseconds (default 24 hours)
 */
export const setToken = (token, expiresIn = 86400000) => {
  const expiryTime = Date.now() + expiresIn;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
};

/**
 * Get JWT token from localStorage
 * @returns {string|null} JWT token or null if not found/expired
 */
export const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);

  if (!token || !expiry) {
    return null;
  }

  // Check if token is expired
  if (Date.now() > parseInt(expiry, 10)) {
    removeToken();
    return null;
  }

  return token;
};

/**
 * Remove JWT token and related data from localStorage
 */
export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
  localStorage.removeItem(USER_KEY);
};

/**
 * Check if a valid token exists
 * @returns {boolean} True if valid token exists
 */
export const isTokenValid = () => {
  return getToken() !== null;
};

/**
 * Store user information in localStorage
 * @param {object} user - User object with username, email, roles
 */
export const setUserInfo = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/**
 * Get user information from localStorage
 * @returns {object|null} User object or null
 */
export const getUserInfo = () => {
  const userJson = localStorage.getItem(USER_KEY);
  return userJson ? JSON.parse(userJson) : null;
};

// ==================== Authentication API Methods ====================

/**
 * Register a new user
 * @param {object} userData - {username, email, password}
 * @returns {Promise<object>} Response with message
 */
export const register = async (userData) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/register`, userData);
    return response.data;
  } catch (error) {
    // Handle different error response formats
    if (error.response?.data) {
      // If the response is a MessageResponse object with a message field
      if (error.response.data.message) {
        throw new Error(error.response.data.message);
      }
      // If the response is validation errors (object with field names)
      if (typeof error.response.data === 'object' && !error.response.data.message) {
        const errorMessages = Object.values(error.response.data).join('. ');
        throw new Error(errorMessages);
      }
    }
    // Fallback for other errors
    throw new Error(error.message || 'Registration failed. Please try again.');
  }
};

/**
 * Login user and store JWT token
 * @param {object} credentials - {username, password}
 * @returns {Promise<object>} Response with token and user info
 */
export const login = async (credentials) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/login`, credentials);
    const { token, username, email, roles } = response.data;

    // Store token and user info
    setToken(token);
    setUserInfo({ username, email, roles });

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Login failed' };
  }
};

/**
 * Logout user (clear local storage)
 */
export const logout = () => {
  removeToken();
  // Optional: call backend logout endpoint if needed (currently stateless)
  // axios.post(`${AUTH_API_URL}/logout`);
};

/**
 * Verify email with token
 * @param {string} token - Verification token from email
 * @returns {Promise<object>} Response with message
 */
export const verifyEmail = async (token) => {
  try {
    const response = await axios.get(`${AUTH_API_URL}/verify-email`, {
      params: { token }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Email verification failed' };
  }
};

/**
 * Request password reset email
 * @param {string} email - User's email address
 * @returns {Promise<object>} Response with message
 */
export const forgotPassword = async (email) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/forgot-password`, null, {
      params: { email }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send reset email' };
  }
};

/**
 * Reset password with token
 * @param {object} resetData - {token, newPassword}
 * @returns {Promise<object>} Response with message
 */
export const resetPassword = async (resetData) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/reset-password`, resetData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Password reset failed' };
  }
};

/**
 * Get current authenticated user info from token
 * @returns {object|null} User info or null if not authenticated
 */
export const getCurrentUser = () => {
  if (!isTokenValid()) {
    return null;
  }
  return getUserInfo();
};

/**
 * Check if current user has a specific role
 * @param {string} role - Role name (e.g., 'ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_USER')
 * @returns {boolean} True if user has the role
 */
export const hasRole = (role) => {
  const user = getCurrentUser();
  if (!user || !user.roles) {
    return false;
  }
  return user.roles.includes(role);
};

/**
 * Check if current user has any of the specified roles
 * @param {string[]} roles - Array of role names
 * @returns {boolean} True if user has at least one of the roles
 */
export const hasAnyRole = (roles) => {
  return roles.some(role => hasRole(role));
};

export default {
  setToken,
  getToken,
  removeToken,
  isTokenValid,
  setUserInfo,
  getUserInfo,
  register,
  login,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  hasRole,
  hasAnyRole
};
