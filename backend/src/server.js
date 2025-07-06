import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import RaceSession from "./classes/RaceSession.js";
import SaveState from "./classes/SaveState.js";
import { startTimer } from "./classes/Timer.js";

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'RECEPTIONIST_KEY',
  'OBSERVER_KEY', 
  'SAFETY_KEY'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ ERROR: Missing required environment variables:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\nPlease set the required environment variables before starting the server:');
  console.error('Example:');
  console.error('export RECEPTIONIST_KEY=8ded6076');
  console.error('export OBSERVER_KEY=662e0f6c');
  console.error('export SAFETY_KEY=a2d393bc');
  console.error('npm start');
  process.exit(1);
}

// Access keys mapping
const ACCESS_KEYS = {
  [process.env.RECEPTIONIST_KEY]: 'Front Desk',
  [process.env.OBSERVER_KEY]: 'Lap Tracker', 
  [process.env.SAFETY_KEY]: 'Race Control',
  'admin123': 'Admin',
  'display123': 'Display'
};

// Validate access key with 500ms delay
async function validateAccessKey(key) {
  await new Promise(resolve => setTimeout(resolve, 500));
  return ACCESS_KEYS[key] || null;
}

const app = express();
const http = createServer(app);

// Configure CORS based on environment
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? [
      'http://localhost',      // Docker frontend
      'http://localhost:80',   // Docker frontend
      'http://localhost:5173', // Development
      'http://localhost:4173'
    ]
  : [
      'http://localhost',      // Docker frontend
      'http://localhost:80',   // Docker frontend
      'http://localhost:5173', // Development
      'http://localhost:4173',
      /^https?:\/\/.*$/  // Allow all HTTP/HTTPS origins in development (includes ngrok)
    ];

const io = new Server(http, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  },
});

// Initialize state
const saveState = new SaveState();
let raceTimer = null;

// Middleware
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Parse JSON bodies - this must come before routes
app.use(express.json());

// Authentication endpoint
app.post('/api/auth/verify', async (req, res) => {
  try {
    const { accessKey } = req.body;
    
    if (!accessKey) {
      return res.status(400).json({ error: 'Access key is required' });
    }
    
    const role = await validateAccessKey(accessKey);
    
    if (role) {
      res.json({ 
        isValid: true, 
        role: role,
        message: 'Access granted'
      });
    } else {
      res.status(401).json({ 
        isValid: false, 
        role: null,
        message: 'Invalid access key'
      });
    }
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      isValid: false, 
      role: null,
      message: 'Internal server error'
    });
  }
});

// Access key management endpoints
app.get('/api/auth/keys', async (req, res) => {
  try {
    // Return the current access keys from environment variables
    const keys = {
      [process.env.RECEPTIONIST_KEY]: 'Front Desk',
      [process.env.OBSERVER_KEY]: 'Lap Tracker',
      [process.env.SAFETY_KEY]: 'Race Control',
      'admin123': 'Admin',
      'display123': 'Display'
    };
    
    res.json({ keys });
  } catch (error) {
    console.error('Error fetching access keys:', error);
    res.status(500).json({ error: 'Failed to fetch access keys' });
  }
});

app.put('/api/auth/keys', async (req, res) => {
  try {
    const { oldKey, newKey, role } = req.body;
    
    if (!oldKey || !newKey || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // For now, just return success since we can't modify environment variables at runtime
    // In a real implementation, you'd want to persist these to a database
    res.json({ success: true, message: 'Access key updated successfully' });
  } catch (error) {
    console.error('Error updating access key:', error);
    res.status(500).json({ error: 'Failed to update access key' });
  }
});

app.delete('/api/auth/keys', async (req, res) => {
  try {
    const { key } = req.body;
    
    if (!key) {
      return res.status(400).json({ error: 'Access key is required' });
    }
    
    // Prevent deletion of admin key
    if (key === 'admin123') {
      return res.status(400).json({ error: 'Cannot delete admin access key' });
    }
    
    // For now, just return success since we can't modify environment variables at runtime
    // In a real implementation, you'd want to persist these to a database
    res.json({ success: true, message: 'Access key deleted successfully' });
  } catch (error) {
    console.error('Error deleting access key:', error);
    res.status(500).json({ error: 'Failed to delete access key' });
  }
});

// Socket.IO Namespaces
const frontDesk = io.of('/front-desk');
const raceControl = io.of('/race-control');
const lapLineTracker = io.of('/lap-tracker');
const nextRace = io.of('/next-race');
const leaderBoard = io.of('/leader-board');

// Handle next race namespace
nextRace.on('connection', async (socket) => {
  console.log('Next race connected:', socket.id);

  // Send initial next race data
  socket.on('get_next_race', async () => {
    const nextSession = saveState.getNextRaceSession();
    socket.emit('update_next_race', nextSession);
  });

  socket.on('disconnect', () => {
    console.log('Next race disconnected:', socket.id);
  });
});

frontDesk.on('connection', async (socket) => {
  console.log('Front desk connected:', socket.id);

  // Send initial sessions data (only sessions that are not marked as safe)
  socket.emit('sessions', await saveState.getFrontDeskSessions());

  // Create new session
  socket.on('create_session', async (sessionId, sessionName, sessionType, duration) => {
    try {
      // Check if session name already exists by iterating through Map values
      const existingSession = Array.from(saveState.sessions.values())
        .find(session => session.sessionName === sessionName);
      
      if (existingSession) {
        throw new Error("Session with this name already exists");
      }
      
      const newSession = new RaceSession(sessionId, sessionName, sessionType, duration);
      await saveState.saveSession(newSession);
      frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
      lapLineTracker.emit('sessions', await saveState.getAllSessions());
      const nextSession = saveState.getNextRaceSession();
      if (nextSession) {
        nextRace.emit('update_next_race', nextSession);
      }
      // Also emit to race control for real-time updates
      raceControl.emit('sessions', await saveState.getAllSessions());
      
      // Update leader board with current session data
      const currentSession = saveState.getCurrentSession();
      if (currentSession) {
        leaderBoard.emit('session_update', currentSession);
        leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('update_session', async ({ sessionId, sessionName, sessionType, duration }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (!session) {
        throw new Error("Session not found");
      }
      
      // Check if the new name conflicts with other sessions
      const existingSession = Array.from(saveState.sessions.values())
        .find(s => s.sessionName === sessionName && s.sessionId !== sessionId);
      
      if (existingSession) {
        throw new Error("Session with this name already exists");
      }
      
      session.updateSession(sessionName, sessionType, duration);
      await saveState.saveSession(session);
      frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
      const nextSession = saveState.getNextRaceSession();
      if (nextSession) {
        nextRace.emit('update_next_race', nextSession);
      }
      // Also emit to race control for real-time updates
      raceControl.emit('sessions', await saveState.getAllSessions());
      
      // Update leader board with current session data
      const currentSession = saveState.getCurrentSession();
      if (currentSession) {
        leaderBoard.emit('session_update', currentSession);
        leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('add_driver', async ({ sessionId, driverName, carNumber }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (session) {
        const assignedCarNumber = session.addDriver(driverName, carNumber);
        await saveState.saveSession(session);
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
        
        // Update leader board with current session data
        const currentSession = saveState.getCurrentSession();
        if (currentSession) {
          leaderBoard.emit('session_update', currentSession);
          leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
        }
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('remove_driver', async ({ sessionId, driverName }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (session) {
        session.removeDriver(driverName);
        await saveState.saveSession(session);
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
        
        // Update leader board with current session data
        const currentSession = saveState.getCurrentSession();
        if (currentSession) {
          leaderBoard.emit('session_update', currentSession);
          leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
        }
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('edit_driver', async ({ sessionId, oldDriverName, newDriverName, newCarNumber }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (session) {
        session.editDriver(oldDriverName, newDriverName, newCarNumber);
        await saveState.saveSession(session);
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
        
        // Update leader board with current session data
        const currentSession = saveState.getCurrentSession();
        if (currentSession) {
          leaderBoard.emit('session_update', currentSession);
          leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
        }
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('delete_session', async (sessionId) => {
    await saveState.removeSession(sessionId);
    frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
    lapLineTracker.emit('sessions', await saveState.getAllSessions());
    const nextSession = saveState.getNextRaceSession();
    if (nextSession) {
      nextRace.emit('update_next_race', nextSession);
    }else{
      nextRace.emit('update_next_race', null);
    }
    // Also emit to race control for real-time updates
    raceControl.emit('sessions', await saveState.getAllSessions());
    
    // Update leader board with current session data
    const currentSession = saveState.getCurrentSession();
    if (currentSession) {
      leaderBoard.emit('session_update', currentSession);
      leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
    }
  });

  socket.on('set_current_race', async (sessionId) => {
    try {
      const success = await saveState.setCurrentSession(sessionId);
      if (success) {
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
        
        // Update leader board with current session data
        const currentSession = saveState.getCurrentSession();
        if (currentSession) {
          leaderBoard.emit('session_update', currentSession);
          leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
        }
      } else {
        socket.emit('error', { message: 'Session not found' });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('Front desk disconnected:', socket.id);
  });
});

raceControl.on('connection', async (socket)=>{


  // ###################### Fred ##########################

  // Delete first session if active
  socket.on('get_first_session_active_status', async () => {
      const isActive = saveState.getFirstSessionActiveStatus();
      socket.emit('first_session_active_status', { isActive });
  });

  socket.on('delete_first_session_if_active', async () => {
    try {
      const success = await saveState.deleteFirstSessionIfActive();

      if (raceTimer) {
        raceTimer();
        raceTimer = null;
      }
      if (success) {
        raceControl.emit('first_session_deleted');
        raceControl.emit('sessions', await saveState.getAllSessions());
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        nextRace.emit('proceed_to_paddock');
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);

          const flagColor = saveState.getFirstSessionFlagColor();
          raceControl.emit('first_session_flag_color', { flagColor });
          raceControl.emit('first_session_flag_changed', { color: flagColor });
        }else {
          nextRace.emit('update_next_race', null);
        
          // No sessions left, emit default flag color
          raceControl.emit('first_session_flag_color', { flagColor: 'green' });
          raceControl.emit('first_session_flag_changed', { color: 'green' });
        }
      } else {
        socket.emit('error', { message: 'First session is not active or does not exist' });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Get first session flag color
  socket.on('get_first_session_flag_color', async () => {
    try {
      const flagColor = saveState.getFirstSessionFlagColor();
      socket.emit('first_session_flag_color', { flagColor });
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Change first session flag color
  socket.on('change_first_session_flag_color', async (color) => {
    try {
      const success = await saveState.changeFirstSessionFlagColor(color);
      if (success) {
        raceControl.emit('first_session_flag_changed', { color });
        raceControl.emit('first_session_flag_color', { flagColor: color });
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        
        // Update leader board with race mode change
        leaderBoard.emit('race_mode_update', { mode: color });
        
        if (color === 'green') {
          // Set the first session (which is now green) as the current session
          const firstSession = saveState.getFirstSession();
          if (firstSession) {
            await saveState.setCurrentSession(firstSession.sessionId);
          }
          const nextSession = saveState.getNextRaceSession();
          nextRace.emit('update_next_race', nextSession);
        }
      } else {
        socket.emit('error', { message: 'First session not found' });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Get sessions
  socket.on('get_sessions', async () => {
    try {
      const sessions = await saveState.getAllSessions();
      socket.emit('sessions', sessions);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('activate_first_session_race', async () => {
    try {
      nextRace.emit('clear_when_start_next_race');
      // ----
      if (raceTimer) {
        raceTimer();
        raceTimer = null;
      }
      const success = await saveState.activateFirstSessionRace();
      if (success) {
        const raceDuration = process.env.NODE_ENV === 'production' ? 10 : 1;
 
        raceTimer = startTimer(
          raceDuration,
          (remainingTime) => {
            // Send timer updates
            raceControl.emit('race_tick', remainingTime);
            leaderBoard.emit('time_remaining_update', { timeRemaining: remainingTime });
          },
          async () => {
            // Set flag to red (danger)
            const success = await saveState.changeFirstSessionFlagColor('red');
            if (success) {
              raceControl.emit('first_session_flag_color', { flagColor: 'red' });
              raceControl.emit('first_session_flag_changed', { color: 'red' });
            }

            // Remove the session after a short delay
            setTimeout(async () => {
              await saveState.removeFirstSession();
              frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
              lapLineTracker.emit('sessions', await saveState.getAllSessions());
              
              // Update next race display
              const nextSession = saveState.getNextRaceSession();
              if (nextSession) {
                nextRace.emit('update_next_race', nextSession);
              } else {
                nextRace.emit('update_next_race', null);
                nextRace.emit('proceed_to_paddock');
              }
              
              // Clear leader board
              leaderBoard.emit('session_update', null);
            }, 1000); // 1 second delay

            raceTimer = null;
          }
        );
        
        raceControl.emit('first_session_race_activated');
        frontDesk.emit('sessions', await saveState.getFrontDeskSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        
        // Update leader board with current session data
        const currentSession = saveState.getCurrentSession();
        if (currentSession) {
          leaderBoard.emit('session_update', currentSession);
          leaderBoard.emit('race_mode_update', { mode: currentSession.flagColor });
        }
      } else {
        socket.emit('error', { message: 'First session not found' });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

})

lapLineTracker.on('connection', async (socket)=>{
// Get sessions
socket.on('get_sessions', async () => {
  try {
    const sessions = await saveState.getAllSessions();
    socket.emit('sessions', sessions);
  } catch (error) {
    socket.emit('error', { message: error.message });
  }
});

// Record lap
socket.on('record_lap', async ({ sessionId, driverName, lapTime }) => {
  try {
    const session = saveState.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.recordLap(driverName, lapTime);
    await saveState.saveSession(session);
    
    // Update all clients with the new session data
    lapLineTracker.emit('sessions', await saveState.getAllSessions());
    
    // Update leader board with current session data
    const currentSession = saveState.getCurrentSession();
    if (currentSession) {
      leaderBoard.emit('session_update', currentSession);
    }
    
  } catch (error) {
    socket.emit('error', { message: error.message });
  }
});

})

// Handle leader-board namespace
leaderBoard.on('connection', async (socket) => {
  console.log('Leader board connected:', socket.id);

  // Send current active session data
  socket.on('get_current_session', async () => {
    try {
      const currentSession = saveState.getCurrentSession();
      if (currentSession) {
        socket.emit('session_update', currentSession);
      } else {
        socket.emit('session_update', null);
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Listen for race mode updates
  socket.on('get_race_mode', async () => {
    try {
      const currentSession = saveState.getCurrentSession();
      if (currentSession) {
        socket.emit('race_mode_update', { mode: currentSession.flagColor });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('Leader board disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '0.0.0.0';
http.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
  console.log('CORS origin:', allowedOrigins);
});

// Error handling
io.on('connect_error', (err) => {
  console.log('Connection error:', err);
});

