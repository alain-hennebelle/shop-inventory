import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';

/**
 * ProtectedRoute component - Wraps routes that require authentication
 * @param {object} props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 * @param {string[]} props.requiredRoles - Optional array of roles required to access the route
 * @param {string} props.redirectTo - Where to redirect if not authenticated (default: '/login')
 * @returns {React.ReactElement}
 */
const ProtectedRoute = ({ children, requiredRoles = [], redirectTo = '/login' }) => {
  const { isAuthenticated, loading, hasAnyRole } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Check role requirements if specified
  if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    // User is authenticated but doesn't have required role
    // Redirect to dashboard with access denied message
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated and has required role (or no role requirement)
  return children;
};

export default ProtectedRoute;
