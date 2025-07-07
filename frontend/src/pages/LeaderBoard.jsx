import { useEffect, useState, useRef } from 'react'
import { formatTime } from '../utils/lib'
import FullscreenButton from '../components/FullscreenButton'
import { Trophy, Timer, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { io } from 'socket.io-client'
import SERVER_CONFIG from '../config'

export default function LeaderBoard() {
  const containerRef = useRef(null)
  const [currentSession, setCurrentSession] = useState(null)
  const [drivers, setDrivers] = useState([])
  const [raceMode, setRaceMode] = useState('safe')
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [error, setError] = useState(null)
  const socketRef = useRef(null)

  // Local state for sorted drivers
  const [sortedDrivers, setSortedDrivers] = useState([])

  useEffect(() => {
    // Connect to leader-board namespace
    socketRef.current = io(`${SERVER_CONFIG.getServerUrl()}/leader-board`, {
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Listen for session updates
    socketRef.current.on('session_update', (sessionData) => {
      console.log('LeaderBoard received session update:', sessionData);
      setCurrentSession(sessionData);
      if (sessionData?.drivers) {
        setDrivers(sessionData.drivers);
      }
    });

    // Listen for race mode updates
    socketRef.current.on('race_mode_update', ({ mode }) => {
      console.log('LeaderBoard received race mode update:', mode);
      setRaceMode(mode);
    });

    // Listen for time remaining updates
    socketRef.current.on('time_remaining_update', ({ timeRemaining }) => {
      console.log('LeaderBoard received time update:', timeRemaining);
      const seconds = Math.max(0, Math.floor(timeRemaining / 1000)); // Convert ms to seconds
      setTimeRemaining(seconds);
    });

    // Listen for errors
    socketRef.current.on('error', ({ message }) => {
      console.error('LeaderBoard error:', message);
      setError(message);
      setTimeout(() => setError(null), 5000);
    });

    // Request initial session data
    socketRef.current.emit('get_current_session');

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    // Sort drivers by best lap time
    const sorted = [...drivers].sort((a, b) => {
      const timeA = a.fastestLap || Infinity
      const timeB = b.fastestLap || Infinity
      return timeA - timeB
    })

    setSortedDrivers(sorted)
  }, [drivers])

  if (!currentSession) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Leader Board</h1>
          <p className="text-muted-foreground">No active session</p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <FullscreenButton containerRef={containerRef} />

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Leader Board</h1>
        <p className="text-muted-foreground">
          Live race positions and lap times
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

      {/* Race Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Time Remaining</p>
                <p className="text-2xl font-mono font-bold mt-1">{formatTime(timeRemaining)}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <Timer className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Race Mode</p>
                <p className={`text-lg font-semibold mt-1 ${
                  raceMode === 'safe' ? 'text-green-600' :
                  raceMode === 'hazard' ? 'text-yellow-600' :
                  raceMode === 'danger' ? 'text-red-600' :
                  'text-foreground'
                }`}>
                  {raceMode.toUpperCase()}
                </p>
              </div>
              <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                raceMode === 'safe' ? 'bg-green-100 text-green-600' :
                raceMode === 'hazard' ? 'bg-yellow-100 text-yellow-600' :
                raceMode === 'danger' ? 'bg-red-100 text-red-600' :
                'bg-muted text-muted-foreground'
              }`}>
                <Trophy className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboard Table */}
      <Card className="shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Race Standings</CardTitle>
          <CardDescription>Live race positions and lap times</CardDescription>
        </CardHeader>
        <CardContent>
          {drivers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Position</TableHead>
                  <TableHead>Car #</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Best Lap</TableHead>
                  <TableHead>Laps</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDrivers.map((driver, index) => (
                  <TableRow key={driver.name}>
                    <TableCell className="font-medium">
                      {index + 1}
                    </TableCell>
                    <TableCell>
                      <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                        {driver.carNumber}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {driver.name}
                    </TableCell>
                    <TableCell>
                      {driver.fastestLap ? `${driver.fastestLap.toFixed(3)}s` : '--.---'}
                    </TableCell>
                    <TableCell>
                      {driver.laps ? driver.laps.length : 0}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Trophy className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">No drivers registered yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
} 