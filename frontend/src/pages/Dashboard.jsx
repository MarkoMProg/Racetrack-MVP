import { Link } from 'react-router-dom';
import { 
  Users, 
  Timer, 
  Flag, 
  BarChart2,
  Calendar,
  Clock,
  Settings as SettingsIcon
} from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Dashboard() {
  const { isAuthenticated, userRole } = useAuthStore();

  const cards = [
    {
      title: 'Front Desk',
      description: 'Manage registrations and check-ins',
      icon: Users,
      path: '/front-desk',
      color: 'bg-blue-500',
      requiresAuth: true,
      roles: ['Front Desk', 'Admin']
    },
    {
      title: 'Lap Tracker',
      description: 'Track and manage race laps',
      icon: Timer,
      path: '/lap-line-tracker',
      color: 'bg-green-500',
      requiresAuth: true,
      roles: ['Lap Tracker', 'Admin']
    },
    {
      title: 'Leaderboard',
      description: 'View current Leaderboard',
      icon: BarChart2,
      path: '/leader-board',
      color: 'bg-purple-500',
      requiresAuth: false,
      roles: ['Display', 'Admin']
    },
    {
      title: 'Race Control',
      description: 'Control and monitor races',
      icon: Flag,
      path: '/race-control',
      color: 'bg-red-500',
      requiresAuth: true,
      roles: ['Race Control', 'Admin']
    },
    {
      title: 'Race Flags',
      description: 'View current race flag',
      icon: Flag,
      path: '/race-flags',
      color: 'bg-yellow-500',
      requiresAuth: false,
      roles: ['Race Control', 'Admin', 'Display']
    },
    {
      title: 'Next Race',
      description: 'View upcoming race schedule',
      icon: Calendar,
      path: '/next-race',
      color: 'bg-orange-500',
      requiresAuth: false,
      roles: ['Front Desk', 'Admin', 'Display']
    },
    {
      title: 'Race Countdown',
      description: 'View current race countdown',
      icon: Clock,
      path: '/race-countdown',
      color: 'bg-indigo-500',
      requiresAuth: false,
      roles: ['Race Control', 'Admin', 'Display']
    },
    {
      title: 'Settings',
      description: 'Manage system settings',
      icon: SettingsIcon,
      path: '/settings',
      color: 'bg-gray-500',
      requiresAuth: true,
      roles: ['Admin']
    }
  ];

  return (
    <div className="animate-fadeIn">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">RaceTrack Dashboard</h1>
        <p className="text-muted-foreground">Welcome to the race management system</p>
        {!isAuthenticated && (
          <p className="text-sm text-muted-foreground mt-2">
            Click on any card to access that section. Some sections require authentication.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <Link
            key={card.path}
            to={card.path}
            className="group block p-6 rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1 animate-slideUp"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${card.color} text-white`}>
                <card.icon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-semibold group-hover:text-primary transition-colors">
                  {card.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {card.description}
                </p>
                {card.requiresAuth && !isAuthenticated && (
                  <p className="text-xs text-orange-600 mt-1">
                    Requires authentication
                  </p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
} 
