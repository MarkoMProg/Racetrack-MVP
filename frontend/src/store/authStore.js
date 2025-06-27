import { create } from 'zustand';
import { verifyAccessKey } from '../utils/lib';

const useAuthStore = create((set, get) => ({
  // Authentication state
  isAuthenticated: false,
  userRole: null,
  accessKey: null,

  // Authentication methods
  authenticate: async (accessKey) => {
    try {
      const result = await verifyAccessKey(accessKey);
      if (result.isValid) {
        set({ 
          isAuthenticated: true, 
          userRole: result.role,
          accessKey: accessKey
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Authentication error:', error);
      return false;
    }
  },

  logout: () => {
    set({ 
      isAuthenticated: false, 
      userRole: null,
      accessKey: null
    });
  },

  // Check if user has permission for a route
  hasPermission: (route) => {
    const { userRole } = get();
    if (!userRole) return false;
    
    const ROLE_PERMISSIONS = {
      'Admin': [
        '/dashboard',
        '/race-control',
        '/front-desk',
        '/lap-line-tracker',
        '/leader-board',
        '/next-race',
        '/race-countdown',
        '/race-flags',
        '/settings'
      ],
      'Race Control': [
        '/race-control',
        '/leader-board',
        '/race-flags'
      ],
      'Front Desk': [
        '/front-desk',
        '/next-race'
      ],
      'Lap Tracker': [
        '/lap-line-tracker',
        '/leader-board'
      ],
      'Display': [
        '/leader-board',
        '/next-race',
        '/race-countdown',
        '/race-flags'
      ]
    };

    return ROLE_PERMISSIONS[userRole]?.includes(route) || false;
  }
}));

export default useAuthStore; 