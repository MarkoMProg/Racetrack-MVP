import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import useMockStore from '../store/mockStore';
import { LogOut } from 'lucide-react';
import { Button } from './ui/button';
import Logo from './Logo';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userRole, logout } = useMockStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white shadow-sm">
        <div className="container flex h-14 items-center">
          <Link to="/dashboard" className="flex items-center">
            <Logo className="mr-4" />
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {userRole}
            </span>
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Outlet />
      </main>
    </div>
  );
} 