import { Navigate } from 'react-router-dom';
import useMockStore from '../store/mockStore';
import { ROLE_PERMISSIONS } from '../utils/lib';

export default function RoleBasedRedirect() {
  const { userRole } = useMockStore();
  
  console.log('RoleBasedRedirect:', {
    userRole,
    allowedRoutes: ROLE_PERMISSIONS[userRole] || []
  });
  
  // Get the first allowed route for the user's role
  const allowedRoutes = ROLE_PERMISSIONS[userRole] || [];
  const defaultRoute = allowedRoutes[0] || '/front-desk';
  
  // For admin users, always redirect to dashboard
  if (userRole === 'Admin') {
    console.log('Admin user, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log('Redirecting to default route:', defaultRoute);
  return <Navigate to={defaultRoute} replace />;
} 