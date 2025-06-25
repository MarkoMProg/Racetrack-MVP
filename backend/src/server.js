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

const app = express();
const http = createServer(app);

// Configure CORS based on environment
const allowedOrigins = [
  'http://localhost:5173',  // Development
  'http://localhost:4173',
  'http://localhost:5001'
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
  origin: allowedOrigins
}));
app.use(express.json());

// Socket.IO Namespaces
const frontDesk = io.of('/front-desk');
const raceControl = io.of('/race-control');
const lapLineTracker = io.of('/lap-tracker');
const nextRace = io.of('/next-race');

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

  // Send initial sessions data
  socket.emit('sessions', await saveState.getAllSessions());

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
      frontDesk.emit('sessions', await saveState.getAllSessions());
      lapLineTracker.emit('sessions', await saveState.getAllSessions());
      const nextSession = saveState.getNextRaceSession();
      if (nextSession) {
        nextRace.emit('update_next_race', nextSession);
      }
      // Also emit to race control for real-time updates
      raceControl.emit('sessions', await saveState.getAllSessions());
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
      frontDesk.emit('sessions', await saveState.getAllSessions());
      const nextSession = saveState.getNextRaceSession();
      if (nextSession) {
        nextRace.emit('update_next_race', nextSession);
      }
      // Also emit to race control for real-time updates
      raceControl.emit('sessions', await saveState.getAllSessions());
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
        frontDesk.emit('sessions', await saveState.getAllSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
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
        frontDesk.emit('sessions', await saveState.getAllSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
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
        frontDesk.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('delete_session', async (sessionId) => {
    await saveState.removeSession(sessionId);
    frontDesk.emit('sessions', await saveState.getAllSessions());
    lapLineTracker.emit('sessions', await saveState.getAllSessions());
    const nextSession = saveState.getNextRaceSession();
    if (nextSession) {
      nextRace.emit('update_next_race', nextSession);
    }else{
      nextRace.emit('update_next_race', null);
    }
    // Also emit to race control for real-time updates
    raceControl.emit('sessions', await saveState.getAllSessions());
  });

  socket.on('set_current_race', async (sessionId) => {
    try {
      const success = await saveState.setCurrentSession(sessionId);
      if (success) {
        frontDesk.emit('sessions', await saveState.getAllSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
        // Also emit to race control for real-time updates
        raceControl.emit('sessions', await saveState.getAllSessions());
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

 // Start race
 /*
 socket.on('start_race', async ({ sessionId, duration }) => {
  try {
    // Clear previous timer if exists
    if (raceTimer) {
      raceTimer();
      raceTimer = null;
    }

    // Set current session
    const success = await saveState.setCurrentSession(sessionId);
    if (!success) {
      throw new Error('Session not found');
    }

    // Start a new timer
    const raceDuration = process.env.NODE_ENV === 'production' ? 10 : 2; // 10 min for production, 2 min for development

    raceTimer = startTimer(
      raceDuration,
      (remainingTime) => {
        // Send timer updates
        raceControl.emit('race_tick', remainingTime);
      },
      async () => {
        // Race ended
        raceControl.emit('race_ended');
        
        // Save final state
        const session = saveState.sessions.get(sessionId);
        if (session) {
          await saveState.saveSession(session);
        }
        
        raceTimer = null;
      }
    );

    // Notify clients that race has started
    raceControl.emit('race_started', { sessionId, duration });
    
  } catch (error) {
    socket.emit('error', { message: error.message });
  }
    });

*/
  // Finish race
  /*
  socket.on('finish_race', async (sessionId) => {
    try {
      if (raceTimer) {
        raceTimer();
        raceTimer = null;
      }
      raceControl.emit('race_ended');
      const session = saveState.sessions.get(sessionId);
      if (session) {
        session.deactivateRace();
        await saveState.saveSession(session);

        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
        }
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });
  */

  // ###################### Fred ##########################

  // Delete first session if active
  socket.on('get_first_session_active_status', async () => {
      const isActive = saveState.getFirstSessionActiveStatus();
      socket.emit('first_session_active_status', { isActive });
  });

  socket.on('delete_first_session_if_active', async () => {
    try {
      const success = await saveState.deleteFirstSessionIfActive();
      if (success) {
        raceControl.emit('first_session_deleted');
        frontDesk.emit('sessions', await saveState.getAllSessions());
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
        frontDesk.emit('sessions', await saveState.getAllSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        if (color === 'green') {
          // Deactivate the current session before moving to the next
          const currentSession = saveState.getCurrentSession();
          if (currentSession) {
            currentSession.deactivateRace();
            await saveState.saveSession(currentSession);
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

  // Activate first session race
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
          },
          async () => {
            // Race ended
            raceControl.emit('race_ended');
//-- flag corlor
            const success = await saveState.changeFirstSessionFlagColor('checkered');
            if (success) {
              raceControl.emit('first_session_flag_color', { flagColor: 'checkered' });
            }

            raceTimer = null;
          }
        );
        
        raceControl.emit('first_session_race_activated');
        frontDesk.emit('sessions', await saveState.getAllSessions());
        lapLineTracker.emit('sessions', await saveState.getAllSessions());
        const nextSession = saveState.getNextRaceSession();
        if (nextSession) {
          nextRace.emit('update_next_race', nextSession);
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
    
  } catch (error) {
    socket.emit('error', { message: error.message });
  }
});

})

// Start server
const PORT = process.env.PORT || 5001;
http.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`);
  console.log('CORS origin:', allowedOrigins);
});

// Error handling
io.on('connect_error', (err) => {
  console.log('Connection error:', err);
});

