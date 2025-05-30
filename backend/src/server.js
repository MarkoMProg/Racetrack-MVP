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


// Socket.IO Namespace for Front Desk
const frontDesk = io.of('/front-desk');
const raceControl = io.of('/race-control');
const lapLineTracker = io.of('/lap-tracker');

frontDesk.on('connection', async (socket) => {
  console.log('Front desk connected:', socket.id);

  // Send initial sessions data
  socket.emit('sessions', await saveState.getAllSessions());

  // Create new session
  socket.on('create_session', async (sessionId, sessionName) => {
    try {
      // Check if session name already exists by iterating through Map values
      const existingSession = Array.from(saveState.sessions.values())
        .find(session => session.sessionName === sessionName);
      
      if (existingSession) {
        throw new Error("Session with this name already exists");
      }
      
      const newSession = new RaceSession(sessionId, sessionName);
      await saveState.saveSession(newSession);
      frontDesk.emit('sessions', await saveState.getAllSessions());
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Add driver to session
  socket.on('add_driver', async ({ sessionId, driverName }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (session) {
        const carNumber = session.addDriver(driverName);
        await saveState.saveSession(session);
        frontDesk.emit('sessions', await saveState.getAllSessions());
        io.of('/next-race').emit('update_next_race', session.toJSON());
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Remove driver from session
  socket.on('remove_driver', async ({ sessionId, driverName }) => {
    try {
      const session = saveState.sessions.get(sessionId);
      if (session) {
        session.removeDriver(driverName);
        await saveState.saveSession(session);
        frontDesk.emit('sessions', await saveState.getAllSessions());
        io.of('/next-race').emit('update_next_race', session.toJSON());
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Delete session
  socket.on('delete_session', async (sessionId) => {

  await saveState.removeSession(sessionId);
  frontDesk.emit('sessions', await saveState.getAllSessions());   
  });


  // Set current race
  socket.on('set_current_race', async (sessionId) => {
    try {
      const success = await saveState.setCurrentSession(sessionId);
      if (success) {
        frontDesk.emit('sessions', await saveState.getAllSessions());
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
    raceTimer = startTimer(
      duration,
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


  // Finish race
  socket.on('finish_race', async (sessionId) => {
    try {

      if (raceTimer) {
        raceTimer();
        raceTimer = null;
      }
      raceControl.emit('race_ended');
      const session = saveState.sessions.get(sessionId);
      if (session) {
        await saveState.saveSession(session);
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });
})

lapLineTracker.on('connection', async (socket)=>{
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

