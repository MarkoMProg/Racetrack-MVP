import { Navigate, useLocation } from 'react-router-dom';
import useMockStore from '../store/mockStore';
import { ROLE_PERMISSIONS } from '../utils/lib';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { userRole } = useMockStore();
  const location = useLocation();
  const currentPath = location.pathname;
  
  // Debug logging
  console.log('ProtectedRoute:', {
    userRole,
    currentPath,
    allowedRoles,
    hasPermission: allowedRoles?.includes(userRole)
  });

  // If no specific roles are required, allow access
  if (!allowedRoles) {
    return children;
  }
  
  // If allowedRoles is specified, check if the user's role is allowed
  if (!allowedRoles.includes(userRole)) {
    console.log('Access denied: Role not allowed');
    // Redirect to the first allowed route for the user's role
    const allowedRoutes = ROLE_PERMISSIONS[userRole] || [];
    const defaultRoute = allowedRoutes[0] || '/front-desk';
    return <Navigate to={defaultRoute} replace />;
  }
  
  return children;
} 