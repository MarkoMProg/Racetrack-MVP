import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { Button } from './ui/button';
import { LogOut } from 'lucide-react';
import Logo from './Logo';

export default function Layout({ children }) {
  // const location = useLocation(); // Removed unused variable
  const navigate = useNavigate();
  const { isAuthenticated, userRole, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      {isAuthenticated && (
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="flex items-center">
                <Logo className="mr-4" />
              </Link>
              {userRole && (
                <span className="text-sm text-muted-foreground">
                  Logged in as: {userRole}
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
} 