import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

// Configure CORS
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true
}));

// Configure Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['polling', 'websocket'],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000,
  connectTimeout: 45000
});

// Middleware
app.use(express.json());

// Add CSP headers
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' http://localhost:*; " +
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' http://localhost:*; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: http://localhost:*; " +
    "connect-src 'self' ws: wss: http://localhost:*; " +
    "font-src 'self' data:; " +
    "object-src 'none'; " +
    "media-src 'self'; " +
    "frame-src 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self';"
  );
  next();
});

// Path to access keys file
const accessKeysPath = path.join(__dirname, '../../frontend/src/data/accessKeys.json');

// Read access keys
app.get('/api/access-keys', async (req, res) => {
  try {
    const data = await fs.readFile(accessKeysPath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading access keys:', error);
    res.status(500).json({ error: 'Failed to read access keys' });
  }
});

// Save access keys
app.post('/api/access-keys', async (req, res) => {
  try {
    const { keys } = req.body;
    await fs.writeFile(accessKeysPath, JSON.stringify({ keys }, null, 2));
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving access keys:', error);
    res.status(500).json({ error: 'Failed to save access keys' });
  }
});

// In-memory storage for race data
let drivers = [];
let currentSession = null;
let nextSession = null;
let isRaceActive = false;
let raceMode = 'safe';
let timeRemaining = 0;

// Timer function
const startTimer = (duration) => {
  timeRemaining = duration;
  const timer = setInterval(() => {
    if (timeRemaining > 0) {
      timeRemaining--;
      io.emit('timeUpdate', timeRemaining);
    } else {
      clearInterval(timer);
      isRaceActive = false;
      io.emit('raceStatus', false);
    }
  }, 1000);
};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Send initial state to new connections
  socket.emit('driversUpdate', drivers);
  socket.emit('sessionUpdate', { current: currentSession, next: nextSession });
  socket.emit('raceStatus', isRaceActive);
  socket.emit('raceMode', raceMode);
  socket.emit('timeUpdate', timeRemaining);

  // Driver Management
  socket.on("registerDriver", (driver) => {
    // Check for duplicate car number
    const isDuplicateNumber = drivers.some(d => d.carNumber === driver.carNumber);
    
    if (isDuplicateNumber) {
      socket.emit("registrationError", {
        message: `Car number ${driver.carNumber} is already registered in this session`
      });
      return;
    }

    const newDriver = {
      id: Date.now().toString(),
      ...driver
    };
    drivers.push(newDriver);
    io.emit("driversUpdate", drivers);
  });

  socket.on("removeDriver", (driverId) => {
    drivers = drivers.filter(d => d.id !== driverId);
    io.emit("driversUpdate", drivers);
  });

  // Session Management
  socket.on("createSession", (session) => {
    if (currentSession) {
      nextSession = session;
    } else {
      currentSession = session;
    }
    io.emit("sessionUpdate", { current: currentSession, next: nextSession });
  });

  socket.on("endSession", () => {
    if (nextSession) {
      currentSession = nextSession;
      nextSession = null;
    } else {
      currentSession = null;
    }
    io.emit("sessionUpdate", { current: currentSession, next: nextSession });
  });

  // Race Control
  socket.on("raceStart", () => {
    if (currentSession) {
      isRaceActive = true;
      raceMode = 'safe';
      startTimer(currentSession.duration);
      io.emit("raceStatus", true);
      io.emit("raceMode", raceMode);
    }
  });

  socket.on("raceMode", (mode) => {
    raceMode = mode;
    io.emit("raceMode", mode);
  });

  socket.on("raceFinish", () => {
    isRaceActive = false;
    raceMode = 'finish';
    io.emit("raceStatus", false);
    io.emit("raceMode", raceMode);
  });

  // Lap Tracking
  socket.on("lapCompleted", ({ driverId, timestamp }) => {
    if (isRaceActive) {
      io.emit("lapTime", { driverId, time: timestamp });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
