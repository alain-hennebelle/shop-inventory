import { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/auth';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const token = authService.getToken();
        const userInfo = authService.getUserInfo();

        if (token && userInfo) {
          setUser(userInfo);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Listen for unauthorized events from API interceptor
    const handleUnauthorizedEvent = () => {
      logout();
    };

    window.addEventListener('unauthorized', handleUnauthorizedEvent);

    return () => {
      window.removeEventListener('unauthorized', handleUnauthorizedEvent);
    };
  }, []);

  /**
   * Register a new user
   * @param {object} userData - {username, email, password}
   * @returns {Promise<object>} Response message
   */
  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Login user
   * @param {object} credentials - {username, password}
   * @returns {Promise<object>} Response with user info
   */
  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      const { username, email, roles } = response;

      setUser({ username, email, roles });
      setIsAuthenticated(true);

      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Logout user
   */
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  /**
   * Verify email with token
   * @param {string} token - Verification token
   * @returns {Promise<object>} Response message
   */
  const verifyEmail = async (token) => {
    try {
      const response = await authService.verifyEmail(token);
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Request password reset email
   * @param {string} email - User's email
   * @returns {Promise<object>} Response message
   */
  const forgotPassword = async (email) => {
    try {
      const response = await authService.forgotPassword(email);
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Reset password with token
   * @param {object} resetData - {token, newPassword}
   * @returns {Promise<object>} Response message
   */
  const resetPassword = async (resetData) => {
    try {
      const response = await authService.resetPassword(resetData);
      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Get current user
   * @returns {object|null} Current user or null
   */
  const getCurrentUser = () => {
    return user;
  };

  /**
   * Check if user has a specific role
   * @param {string} role - Role name (e.g., 'ROLE_ADMIN')
   * @returns {boolean} True if user has the role
   */
  const hasRole = (role) => {
    if (!user || !user.roles) {
      return false;
    }
    return user.roles.includes(role);
  };

  /**
   * Check if user has any of the specified roles
   * @param {string[]} roles - Array of role names
   * @returns {boolean} True if user has at least one role
   */
  const hasAnyRole = (roles) => {
    return roles.some(role => hasRole(role));
  };

  /**
   * Update user info in state (e.g., after profile update)
   * @param {object} updatedUser - Updated user data
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    authService.setUserInfo(updatedUser);
  };

  /**
   * Handle 401 Unauthorized errors (auto-logout)
   * This should be called by API interceptors
   */
  const handleUnauthorized = () => {
    logout();
    // Optionally show a notification
    console.warn('Session expired. Please login again.');
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    register,
    login,
    logout,
    verifyEmail,
    forgotPassword,
    resetPassword,
    getCurrentUser,
    hasRole,
    hasAnyRole,
    updateUser,
    handleUnauthorized
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
