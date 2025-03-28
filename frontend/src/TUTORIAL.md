# Race Track Application - Backend Integration Tutorial

This tutorial will guide you through implementing the backend functionality for the Race Track application. Each section corresponds to a specific feature that needs to be integrated.

## 1. Socket.IO Setup

### Server Setup
1. Create a new file `backend/src/server.js`
2. Install required dependencies:
   ```bash
   npm install express socket.io cors
   ```
3. Set up the basic server with Socket.IO:
   ```javascript
   import express from 'express';
   import { createServer } from 'http';
   import { Server } from 'socket.io';
   import cors from 'cors';

   const app = express();
   const httpServer = createServer(app);
   const io = new Server(httpServer, {
     cors: {
       origin: "http://localhost:5173",
       credentials: true
     }
   });
   ```

### Client Setup
1. Create `frontend/src/utils/socket.js`
2. Install socket.io-client:
   ```bash
   npm install socket.io-client
   ```
3. Set up the socket connection:
   ```javascript
   import io from 'socket.io-client';
   export const socket = io('http://localhost:3000', {
     withCredentials: true
   });
   ```

## 2. Authentication Implementation

### Backend
1. Create an authentication middleware:
   ```javascript
   // backend/src/middleware/auth.js
   export const authenticateSocket = (socket, next) => {
     const accessKey = socket.handshake.auth.accessKey;
     // Verify access key against database
     // Set user role in socket.data
     next();
   };
   ```

2. Add authentication to Socket.IO:
   ```javascript
   io.use(authenticateSocket);
   ```

### Frontend
1. Update the store's authenticate function:
   ```javascript
   authenticate: async (accessKey) => {
     try {
       const response = await fetch('/api/verify-key', {
         method: 'POST',
         body: JSON.stringify({ accessKey })
       });
       const data = await response.json();
       if (data.success) {
         socket.auth = { accessKey };
         socket.connect();
         set({ isAuthenticated: true, userRole: data.role });
         return true;
       }
       return false;
     } catch (error) {
       console.error('Authentication error:', error);
       return false;
     }
   }
   ```

## 3. Real-time Updates Implementation

### Backend
1. Set up event handlers in `server.js`:
   ```javascript
   io.on('connection', (socket) => {
     // Send initial state
     socket.emit('initialState', {
       drivers: drivers,
       currentSession,
       raceStatus: isRaceActive
     });

     // Handle driver registration
     socket.on('registerDriver', (driver) => {
       // Add driver to database
       // Broadcast to all clients
       io.emit('driversUpdate', drivers);
     });

     // Handle race control events
     socket.on('raceStart', () => {
       // Update race status
       io.emit('raceStatus', true);
     });
   });
   ```

### Frontend
1. Update the store to use socket events:
   ```javascript
   useEffect(() => {
     // Listen for updates
     socket.on('driversUpdate', (drivers) => {
       set({ drivers });
     });

     socket.on('raceStatus', (isActive) => {
       set({ isRaceActive: isActive });
     });

     // Cleanup
     return () => {
       socket.off('driversUpdate');
       socket.off('raceStatus');
     };
   }, []);
   ```

## 4. Database Integration

### Backend
1. Set up a database (e.g., MongoDB):
   ```javascript
   // backend/src/models/Driver.js
   import mongoose from 'mongoose';

   const driverSchema = new mongoose.Schema({
     name: String,
     carNumber: String,
     class: String,
     bestLap: String,
     lastLap: String,
     lapsCompleted: Number,
     position: Number
   });

   export const Driver = mongoose.model('Driver', driverSchema);
   ```

2. Create database operations:
   ```javascript
   // backend/src/services/driverService.js
   export const createDriver = async (driverData) => {
     const driver = new Driver(driverData);
     return await driver.save();
   };

   export const getDrivers = async () => {
     return await Driver.find();
   };
   ```

### Frontend
1. Update API calls in the store:
   ```javascript
   registerDriver: async (driver) => {
     try {
       const response = await fetch('/api/drivers', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(driver)
       });
       const newDriver = await response.json();
       set((state) => ({
         drivers: [...state.drivers, newDriver]
       }));
     } catch (error) {
       console.error('Error registering driver:', error);
     }
   }
   ```

## 5. Race Control Implementation

### Backend
1. Add race control events:
   ```javascript
   socket.on('raceStart', async () => {
     // Update race status in database
     await Race.updateOne({}, { isActive: true });
     io.emit('raceStatus', true);
   });

   socket.on('raceFinish', async () => {
     // Update race status in database
     await Race.updateOne({}, { isActive: false });
     io.emit('raceStatus', false);
   });
   ```

### Frontend
1. Update race control functions:
   ```javascript
   startRace: async () => {
     try {
       await fetch('/api/race/start', { method: 'POST' });
       set({ isRaceActive: true, raceMode: 'safe' });
     } catch (error) {
       console.error('Error starting race:', error);
     }
   }
   ```

## 6. Lap Tracking Implementation

### Backend
1. Create lap tracking events:
   ```javascript
   socket.on('lapCompleted', async ({ driverId, timestamp }) => {
     // Save lap time to database
     await LapTime.create({
       driverId,
       timestamp,
       lapNumber: await getNextLapNumber(driverId)
     });
     // Broadcast to all clients
     io.emit('lapTime', { driverId, timestamp });
   });
   ```

### Frontend
1. Update lap tracking in the store:
   ```javascript
   recordLap: async (driverId, timestamp) => {
     try {
       await fetch('/api/laps', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ driverId, timestamp })
       });
       // Update local state
       set((state) => ({
         lapTimes: [...state.lapTimes, { driverId, timestamp }]
       }));
     } catch (error) {
       console.error('Error recording lap:', error);
     }
   }
   ```

## Testing

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Test each feature:
   - Authentication with different access keys
   - Driver registration and management
   - Race control (start/stop)
   - Lap tracking
   - Real-time updates

## Common Issues and Solutions

1. CORS Issues
   - Ensure CORS is properly configured on both frontend and backend
   - Check that credentials are being sent correctly

2. Socket Connection Issues
   - Verify the server is running
   - Check the connection URL is correct
   - Ensure authentication is working

3. Database Connection Issues
   - Verify database credentials
   - Check database connection string
   - Ensure database is running

4. Real-time Update Issues
   - Check socket event names match
   - Verify event handlers are properly set up
   - Ensure cleanup is done in useEffect 