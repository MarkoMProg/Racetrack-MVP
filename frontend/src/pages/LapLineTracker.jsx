import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { recordLap, resetStopper, isTiming, getCurrentLapTime } from '../../classes/Stopper.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Timer, Clock, Trophy, AlertCircle } from 'lucide-react';
import SERVER_CONFIG from '../config';

function LapLineTracker() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [error, setError] = useState(null);
  const [stoppers, setStoppers] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to lap tracker namespace
    socketRef.current = io(`${SERVER_CONFIG.getServerUrl()}/lap-tracker`, {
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Lap Line Tracker</h1>
          <p className="text-muted-foreground">No active session</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Lap Line Tracker</h1>
        <p className="text-muted-foreground">
          Record lap times as cars cross the finish line
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Session Info */}
      <Card className="shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Current Session</CardTitle>
          <CardDescription>Active race session details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Session Name</p>
              <p className="text-lg font-semibold">{currentSession.sessionName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Session ID</p>
              <p className="text-lg font-mono">{currentSession.sessionId}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={currentSession.isRaceActive === 'active' ? 'default' : 'secondary'}>
                {currentSession.isRaceActive}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Driver Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentSession.drivers.map((driver) => (
          <Card key={driver.name} className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg">
                    #{driver.carNumber} - {driver.name}
                  </CardTitle>
                  {stoppers[driver.name]?.isTiming && (
                    <Badge variant="outline" className="mt-2">
                      <Timer className="h-3 w-3 mr-1" />
                      Timing
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Current Lap:</span>
                <span className="font-mono font-medium text-blue-600">
                  {stoppers[driver.name]?.isTiming ? `${stoppers[driver.name].currentLapTime}s` : 'Not timing'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Last Lap:</span>
                <span className="font-mono font-medium">
                  {stoppers[driver.name]?.lastLap || 'No laps yet'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Lap Count:</span>
                <span className="font-medium">
                  {stoppers[driver.name]?.lapCount || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Fastest Lap:</span>
                <span className="font-mono font-medium text-green-600">
                  {driver.fastestLap ? `${driver.fastestLap.toFixed(3)}s` : 'N/A'}
                </span>
              </div>
              
              <Button 
                onClick={() => handleLap(driver.name)}
                className="w-full mt-4"
                size="lg"
                variant={stoppers[driver.name]?.isTiming ? "default" : "outline"}
                disabled={currentSession.isRaceActive !== 'active'}
              >
                {currentSession.isRaceActive !== 'active' ? (
                  <>
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Race Not Active
                  </>
                ) : stoppers[driver.name]?.isTiming ? (
                  <>
                    <Clock className="h-4 w-4 mr-2" />
                    Record Lap
                  </>
                ) : (
                  <>
                    <Timer className="h-4 w-4 mr-2" />
                    Start Timing
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default LapLineTracker; 