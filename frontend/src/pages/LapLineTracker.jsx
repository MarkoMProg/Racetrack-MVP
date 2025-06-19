import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { recordLap, resetStopper, isTiming, getCurrentLapTime } from '../../classes/Stopper.js';

const SOCKET_URL = process.env.NODE_ENV === 'development'
  ? 'http://localhost:5001'
  : 'http://localhost:5001';

function LapLineTracker() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [error, setError] = useState(null);
  const [stoppers, setStoppers] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to lap tracker namespace
    socketRef.current = io(`${SOCKET_URL}/lap-tracker`, {
      path: '/socket.io',
    });

    // Listen for session updates
    socketRef.current.on('sessions', (sessionsData) => {
      console.log('LapLineTracker received sessions:', sessionsData);
      setSessions(sessionsData);
      // Find the active session
      const activeSession = sessionsData.find(session => session.isRaceActive === 'active');
      console.log('Active session found:', activeSession);
      setCurrentSession(activeSession || null);
    });

    // Listen for race activation event
    socketRef.current.on('first_session_race_activated', () => {
      console.log('Race activated event received');
      // Request updated sessions
      socketRef.current?.emit('get_sessions');
    });

    // Listen for errors
    socketRef.current.on('error', ({ message }) => {
      console.error('LapLineTracker error:', message);
      setError(message);
      setTimeout(() => setError(null), 5000);
    });

    // Request initial sessions
    socketRef.current.emit('get_sessions');

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Reset stoppers when session changes
  useEffect(() => {
    if (currentSession) {
      console.log('Current session changed, resetting stoppers');
      resetStopper();
      setStoppers({});
    }
  }, [currentSession?.sessionId]); // Only reset when session ID changes, not when session data updates

  // Update current lap times for drivers who are timing
  useEffect(() => {
    const interval = setInterval(() => {
      setStoppers(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(driverName => {
          if (updated[driverName]?.isTiming) {
            const currentTime = getCurrentLapTime(driverName);
            if (currentTime !== null) {
              updated[driverName] = {
                ...updated[driverName],
                currentLapTime: currentTime.toFixed(3)
              };
            }
          }
        });
        return updated;
      });
    }, 100); // Update every 100ms for smooth display

    return () => clearInterval(interval);
  }, []);

  const handleLap = (driverName) => {
    if (!currentSession) return;

    console.log(`Handling lap for ${driverName}`);
    console.log(`Before recordLap - isTiming: ${isTiming(driverName)}`);

    // Use the Stopper class to get accurate lap time
    const lapTime = recordLap(driverName);
    
    console.log(`After recordLap - lapTime: ${lapTime}, isTiming: ${isTiming(driverName)}`);
    
    if (lapTime !== null) {
      // This is a completed lap - record it on the backend
      console.log(`Recording lap time: ${lapTime}s for ${driverName}`);
      socketRef.current?.emit('record_lap', {
        sessionId: currentSession.sessionId,
        driverName: driverName,
        lapTime: lapTime
      });

      // Update local stopper state - maintain isTiming as true
      setStoppers(prev => ({
        ...prev,
        [driverName]: {
          lastLap: `${lapTime.toFixed(3)}s`,
          lapCount: (prev[driverName]?.lapCount || 0) + 1,
          timestamp: new Date().toLocaleTimeString(),
          isTiming: true, // Always true once timing has started
          currentLapTime: '0.000' // Reset to 0 for next lap
        }
      }));
    } else {
      // First time - just start the timer
      console.log(`Starting timing for ${driverName}`);
      setStoppers(prev => ({
        ...prev,
        [driverName]: {
          lastLap: 'Timing started',
          lapCount: 0,
          timestamp: new Date().toLocaleTimeString(),
          isTiming: true, // Set to true when timing starts
          currentLapTime: '0.000'
        }
      }));
    }
  };

  if (!currentSession) {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Lap Line Tracker</h1>
        <p className="text-gray-600">No active session</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Lap Line Tracker</h1>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-lg font-semibold">Current Session: {currentSession.sessionName}</h2>
        <p className="text-gray-600">Session ID: {currentSession.sessionId}</p>
        <p className="text-gray-600">Status: {currentSession.isRaceActive}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentSession.drivers.map((driver) => (
          <div
            key={driver.name}
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold">
                #{driver.carNumber} - {driver.name}
              </h3>
              {stoppers[driver.name]?.isTiming && (
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                  Timing
                </span>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Lap:</span>
                <span className="font-medium text-blue-600">
                  {stoppers[driver.name]?.isTiming ? `${stoppers[driver.name].currentLapTime}s` : 'Not timing'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Lap:</span>
                <span className="font-medium">
                  {stoppers[driver.name]?.lastLap || 'No laps yet'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Lap Count:</span>
                <span className="font-medium">
                  {stoppers[driver.name]?.lapCount || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fastest Lap:</span>
                <span className="font-medium text-green-600">
                  {driver.fastestLap ? `${driver.fastestLap.toFixed(3)}s` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Laps:</span>
                <span className="font-medium">
                  {driver.laps ? driver.laps.length : 0}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleLap(driver.name)}
              className={`mt-4 w-full py-2 px-4 rounded transition-colors ${
                stoppers[driver.name]?.isTiming 
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {(() => {
                const isTimingState = stoppers[driver.name]?.isTiming;
                console.log(`Button state for ${driver.name}: isTiming=${isTimingState}`);
                return isTimingState ? 'Record Lap' : 'Start Timing';
              })()}
            </button>
          </div>
        ))}
      </div>

      {/* Recent Lap Times */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">All Lap Times</h2>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Driver
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Car #
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lap Times
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fastest
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentSession.drivers.map((driver) => (
                <tr key={driver.name}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {driver.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    #{driver.carNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div className="max-h-32 overflow-y-auto">
                      {driver.laps && driver.laps.length > 0 ? (
                        driver.laps.map((lap, index) => (
                          <div key={index} className="mb-1">
                            Lap {index + 1}: {lap.toFixed(3)}s
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400">No laps recorded</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    {driver.fastestLap ? `${driver.fastestLap.toFixed(3)}s` : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LapLineTracker; 