// Mock data for the application
// TODO: Replace with real API calls to backend endpoints
// Example API endpoints to implement:
// GET /api/drivers - Get all registered drivers
// POST /api/drivers - Register a new driver
// PUT /api/drivers/:id - Update driver information
// DELETE /api/drivers/:id - Remove a driver

export const mockDrivers = [
  {
    id: '1',
    name: 'John Doe',
    carNumber: '42',
    class: 'Pro',
    bestLap: '1:23.456',
    lastLap: '1:24.789',
    lapsCompleted: 12,
    position: 1
  },
  {
    id: '2',
    name: 'Jane Smith',
    carNumber: '24',
    class: 'Pro',
    bestLap: '1:23.789',
    lastLap: '1:25.123',
    lapsCompleted: 12,
    position: 2
  },
  {
    id: '3',
    name: 'Mike Johnson',
    carNumber: '7',
    class: 'Amateur',
    bestLap: '1:24.123',
    lastLap: '1:25.456',
    lapsCompleted: 11,
    position: 3
  }
];

// TODO: Replace with real API calls to backend endpoints
// Example API endpoints to implement:
// GET /api/sessions - Get all race sessions
// POST /api/sessions - Create a new session
// PUT /api/sessions/:id - Update session information
// DELETE /api/sessions/:id - Remove a session
// GET /api/sessions/current - Get current active session
// GET /api/sessions/upcoming - Get upcoming sessions

export const mockSessions = [
  {
    id: 1,
    name: "Morning Practice",
    type: "Practice",
    startTime: "2024-03-27T09:00:00",
    duration: 1800,
    status: "completed"
  },
  {
    id: 2,
    name: "Qualifying Session",
    type: "Qualifying",
    startTime: "2024-03-27T11:00:00",
    duration: 3600,
    status: "active"
  },
  {
    id: 3,
    name: "Main Race",
    type: "Race",
    startTime: "2024-03-27T14:00:00",
    duration: 7200,
    status: "upcoming"
  }
];

// TODO: Replace with real-time WebSocket connection
// WebSocket events to implement:
// - raceStatus:update - Update race status (flags, timing, etc.)
// - raceStatus:start - Start a new race session
// - raceStatus:end - End current race session
// - raceStatus:flag - Change race flag status
// - raceStatus:incident - Report track incident
// Example WebSocket connection:
// const ws = new WebSocket('ws://your-backend-url/race-status');
// ws.onmessage = (event) => {
//   const data = JSON.parse(event.data);
//   // Update race status based on event type
// };

export const mockRaceStatus = {
  currentFlag: "green",
  isActive: true,
  startTime: "2024-03-27T11:00:00",
  currentLap: 8,
  totalLaps: 20,
  timeRemaining: 3000,
  raceMode: "qualifying",
  incidents: [
    {
      id: 1,
      lap: 5,
      driver: "Emma Wilson",
      carNumber: "88",
      type: "track_limit",
      location: "Turn 3",
      status: "investigating"
    },
    {
      id: 2,
      lap: 7,
      driver: "Lisa Anderson",
      carNumber: "11",
      type: "track_limit",
      location: "Turn 7",
      status: "penalty_applied"
    }
  ],
  trackConditions: {
    temperature: "28°C",
    humidity: "65%",
    trackTemp: "35°C",
    windSpeed: "12 km/h",
    windDirection: "NW"
  }
};

// TODO: Replace with real-time WebSocket connection
// WebSocket events to implement:
// - lapTimes:new - New lap time recorded
// - lapTimes:update - Lap time updated
// - lapTimes:delete - Lap time removed
// - lapTimes:penalty - Add/remove time penalty
// - lapTimes:invalid - Mark lap as invalid
// Example WebSocket connection:
// const ws = new WebSocket('ws://your-backend-url/lap-times');
// ws.onmessage = (event) => {
//   const data = JSON.parse(event.data);
//   // Update lap times based on event type
// };

export const mockLapTimes = [
  {
    id: 1,
    driverId: "1",
    lapNumber: 1,
    time: "1:23.456",
    timestamp: Date.now() - 3600000
  },
  {
    id: 2,
    driverId: "2",
    lapNumber: 1,
    time: "1:24.789",
    timestamp: Date.now() - 3500000
  },
  {
    id: 3,
    driverId: "3",
    lapNumber: 1,
    time: "1:25.123",
    timestamp: Date.now() - 3400000
  },
  {
    id: 4,
    driverId: "1",
    lapNumber: 2,
    time: "1:23.789",
    timestamp: Date.now() - 3300000
  },
  {
    id: 5,
    driverId: "2",
    lapNumber: 2,
    time: "1:24.456",
    timestamp: Date.now() - 3200000
  },
  {
    id: 6,
    driverId: "3",
    lapNumber: 2,
    time: "1:25.789",
    timestamp: Date.now() - 3100000
  }
];

export const mockCurrentSession = {
  id: 2,
  name: "Qualifying Session",
  type: "Qualifying",
  startTime: "2024-03-27T11:00:00",
  duration: 3600,
  status: "active",
  timeRemaining: 3000
};

// TODO: Replace with real API calls to backend endpoints
// Example API endpoints to implement:
// POST /api/auth/verify - Verify access key
// GET /api/auth/role - Get user role based on access key
// POST /api/auth/logout - Logout user

export const mockAccessKeys = {
  'admin123': 'Admin',
  'race123': 'Race Control',
  'desk123': 'Front Desk',
  'lap123': 'Lap Tracker',
  'display123': 'Display'
};

// TODO: Replace with real-time WebSocket connection
// WebSocket events to implement:
// - display:update - Update display data
// - display:leaderboard - Update leaderboard
// - display:lastLap - Update last lap information
// Example WebSocket connection:
// const ws = new WebSocket('ws://your-backend-url/display');
// ws.onmessage = (event) => {
//   const data = JSON.parse(event.data);
//   // Update display data based on event type
// };

export const mockDisplayData = {
  currentSession: {
    name: "Qualifying Session",
    type: "Qualifying",
    timeRemaining: 3000,
    currentLap: 3,
    totalLaps: 20
  },
  leaderboard: [
    {
      position: 1,
      driverName: "John Smith",
      carNumber: "44",
      bestLap: "1:23.456",
      gap: "-"
    },
    {
      position: 2,
      driverName: "Mike Johnson",
      carNumber: "77",
      bestLap: "1:24.123",
      gap: "+0.667"
    },
    {
      position: 3,
      driverName: "Sarah Williams",
      carNumber: "33",
      bestLap: "1:24.789",
      gap: "+1.333"
    }
  ],
  lastLap: {
    driverName: "John Smith",
    carNumber: "44",
    lapTime: "1:23.456",
    sector1: "28.123",
    sector2: "32.456",
    sector3: "22.877"
  }
};

// TODO: Replace with real API calls to backend endpoints
// Example API endpoints to implement:
// GET /api/next-race - Get next race information
// GET /api/next-race/current - Get current session details
// GET /api/next-race/upcoming - Get upcoming sessions
// WebSocket events to implement:
// - nextRace:update - Update next race information
// - nextRace:current - Update current session
// - nextRace:upcoming - Update upcoming sessions

export const mockNextRace = {
  eventName: "Spring Championship 2024",
  trackName: "Silverstone Circuit",
  date: "April 15, 2024",
  startTime: "14:00",
  weather: {
    temperature: 22,
    conditions: "Partly Cloudy",
    precipitation: 20,
    windSpeed: 15
  },
  entryList: [
    {
      id: 1,
      carNumber: "44",
      driverName: "John Smith",
      team: "Team Alpha",
      class: "Pro",
      status: "confirmed"
    },
    {
      id: 2,
      carNumber: "77",
      driverName: "Mike Johnson",
      team: "Team Beta",
      class: "Pro",
      status: "confirmed"
    },
    {
      id: 3,
      carNumber: "33",
      driverName: "Sarah Williams",
      team: "Team Gamma",
      class: "Amateur",
      status: "pending"
    }
  ],
  schedule: [
    {
      id: 1,
      name: "Practice Session",
      time: "09:00 - 10:30",
      duration: "90 min"
    },
    {
      id: 2,
      name: "Qualifying",
      time: "11:00 - 12:00",
      duration: "60 min"
    },
    {
      id: 3,
      name: "Race",
      time: "14:00 - 16:00",
      duration: "120 min"
    }
  ]
}; 