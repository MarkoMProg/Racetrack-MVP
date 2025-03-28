import { create } from 'zustand';
import { mockDrivers, mockSessions, mockAccessKeys, mockCurrentSession } from '../data/mockData';

// TODO: Replace with real socket connection
// import { socket } from '../utils/socket';

const useMockStore = create((set, get) => ({
  // Authentication state
  isAuthenticated: false,
  userRole: null,
  accessKeys: mockAccessKeys,

  // Race status state
  raceStatus: {
    isActive: false,
    currentFlag: 'green',
    startTime: null,
    endTime: null,
  },

  // Race data state
  drivers: mockDrivers,
  sessions: mockSessions,
  currentSession: mockCurrentSession,
  raceMode: 'safe',
  timeRemaining: 0,
  lapTimes: [],

  // Initialize the store
  init: () => {
    // Reset store to initial state
    set({
      isAuthenticated: false,
      userRole: null,
      raceStatus: {
        isActive: false,
        currentFlag: 'green',
        startTime: null,
        endTime: null,
      },
      currentSession: null,
      raceMode: 'safe',
      timeRemaining: 0,
    });
  },

  // Authentication methods
  authenticate: (accessKey) => {
    const role = mockAccessKeys[accessKey];
    if (role) {
      set({ isAuthenticated: true, userRole: role });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ isAuthenticated: false, userRole: null });
  },

  // Access key management
  updateAccessKey: (oldKey, newKey) => {
    const role = get().accessKeys[oldKey];
    if (!role) return false;

    set((state) => {
      const newAccessKeys = { ...state.accessKeys };
      delete newAccessKeys[oldKey];
      newAccessKeys[newKey] = role;
      return { accessKeys: newAccessKeys };
    });
    return true;
  },

  deleteAccessKey: (key) => {
    if (key === 'admin123') return false; // Prevent deleting admin key

    set((state) => {
      const newAccessKeys = { ...state.accessKeys };
      delete newAccessKeys[key];
      return { accessKeys: newAccessKeys };
    });
    return true;
  },

  // TODO: Implement real driver management
  // These will be replaced with socket events
  registerDriver: (driver) => {
    const newDriver = {
      id: Date.now().toString(),
      ...driver
    };
    set((state) => ({
      drivers: [...state.drivers, newDriver]
    }));
  },

  removeDriver: (driverId) => {
    set((state) => ({
      drivers: state.drivers.filter(d => d.id !== driverId)
    }));
  },

  // Session management methods
  createSession: (sessionData) => {
    set((state) => ({
      sessions: [...state.sessions, { ...sessionData, id: Date.now() }],
    }));
  },

  endSession: (sessionId) => {
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.id === sessionId ? { ...session, status: 'completed' } : session
      ),
    }));
  },

  setCurrentSession: (session) => {
    set({ currentSession: session });
  },

  setRaceMode: (mode) => {
    set({ raceMode: mode });
  },

  setTimeRemaining: (time) => {
    set({ timeRemaining: time });
  },

  // TODO: Implement real race control
  startRace: () => {
    set({ isRaceActive: true, raceMode: 'safe' });
  },

  finishRace: () => {
    set({ isRaceActive: false, raceMode: 'finish' });
  },

  // TODO: Implement real lap tracking
  recordLap: (driverId, timestamp) => {
    const newLap = {
      driverId,
      lapNumber: get().lapTimes.length + 1,
      time: timestamp,
      timestamp: Date.now()
    };
    set((state) => ({
      lapTimes: [...state.lapTimes, newLap]
    }));
  },

  // TODO: Implement real time updates
  // This will be replaced with socket events
  updateTime: (time) => {
    set({ timeRemaining: time });
  },

  // Reset store to initial state
  resetStore: () => {
    get().init();
  },

  // Race status methods
  updateRaceStatus: (newStatus) => {
    set((state) => ({
      raceStatus: {
        ...state.raceStatus,
        ...newStatus,
      },
    }));
  },
}));

export default useMockStore; 