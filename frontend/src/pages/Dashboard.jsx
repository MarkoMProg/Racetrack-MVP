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
import useMockStore from '../store/mockStore';
import { ROLE_PERMISSIONS } from '../utils/lib';

export default function Dashboard() {
  const { userRole } = useMockStore();
  const allowedRoutes = ROLE_PERMISSIONS[userRole] || [];

  const cards = [
    {
      title: 'Front Desk',
      description: 'Manage registrations and check-ins',
      icon: Users,
      path: '/front-desk',
      color: 'bg-blue-500',
      roles: ['Front Desk', 'Admin']
    },
    {
      title: 'Lap Tracker',
      description: 'Track and manage race laps',
      icon: Timer,
      path: '/lap-tracker',
      color: 'bg-green-500',
      roles: ['Lap Tracker', 'Admin']
    },
    {
      title: 'Display',
      description: 'View race information and statistics',
      icon: BarChart2,
      path: '/display',
      color: 'bg-purple-500',
      roles: ['Display', 'Admin']
    },
    {
      title: 'Race Control',
      description: 'Control and monitor races',
      icon: Flag,
      path: '/race-control',
      color: 'bg-red-500',
      roles: ['Race Control', 'Admin']
    },
    {
      title: 'Race Flags',
      description: 'Manage race flags and safety conditions',
      icon: Flag,
      path: '/race-flags',
      color: 'bg-yellow-500',
      roles: ['Race Control', 'Admin', 'Display']
    },
    {
      title: 'Next Race',
      description: 'View upcoming race schedule',
      icon: Calendar,
      path: '/next-race',
      color: 'bg-orange-500',
      roles: ['Front Desk', 'Admin', 'Display']
    },
    {
      title: 'Race Countdown',
      description: 'Manage race timing',
      icon: Clock,
      path: '/race-countdown',
      color: 'bg-indigo-500',
      roles: ['Race Control', 'Admin', 'Display']
    },
    {
      title: 'Settings',
      description: 'Configure system settings',
      icon: SettingsIcon,
      path: '/settings',
      color: 'bg-gray-500',
      roles: ['Admin']
    }
  ];

  return (
    <div className="animate-fadeIn">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to RaceTrack management system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cards
          .filter(card => card.roles.includes(userRole))
          .map((card, index) => (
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
                </div>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
} 