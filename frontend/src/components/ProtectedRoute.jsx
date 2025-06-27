import useAuthStore from '../store/authStore';
import AccessKeyForm from './AccessKeyForm';

export default function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, userRole, hasPermission } = useAuthStore();
  
  // If not authenticated, show login form
  if (!isAuthenticated) {
    return <AccessKeyForm />;
  }

  // If role is required, check if user has the required role
  if (requiredRole && userRole !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  // If route requires specific permission, check it
  if (!hasPermission(window.location.pathname)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
} 