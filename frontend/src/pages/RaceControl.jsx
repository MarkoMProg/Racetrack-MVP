import { useState, useEffect, useRef } from 'react'
import {io} from 'socket.io-client'
import { Play, Pause, Flag, AlertCircle, Timer } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { useToast } from '../hooks/use-toast'
import { CheckSquare } from 'lucide-react'

function RaceControl() {
  const { toast } = useToast()
  const socketRef = useRef(null)
  
  // Local state
  const [sessions, setSessions] = useState([])
  const [currentSession, setCurrentSession] = useState(null)
  const [currentFlag, setCurrentFlag] = useState('green')
  const [isRaceActive, setIsRaceActive] = useState(false)
  /*
  const [newSession, setNewSession] = useState({
    name: '',
    type: 'Practice',
    duration: 1800 // 30 minutes in seconds
  })
    */
  useEffect(() => {
    // Connect to race control namespace
    socketRef.current = io('http://localhost:5001/race-control')
    
    // Get initial flag color and sessions
    socketRef.current.emit('get_first_session_flag_color')
    // this should  make active status works
    socketRef.current.emit('get_first_session_active_status')
    
    socketRef.current.on('first_session_active_status', ({ isActive }) => {
        setIsRaceActive(isActive)
    })
    // Listen for flag color updates
    socketRef.current.on('first_session_flag_color', ({ flagColor }) => {
      setCurrentFlag(flagColor)
    })
    
    socketRef.current.on('first_session_flag_changed', ({ color }) => {
      setCurrentFlag(color)
    })
    
    socketRef.current.on('first_session_race_activated', () => {
      setIsRaceActive(true)
    })
    
    socketRef.current.on('first_session_deleted', () => {
      setIsRaceActive(false)
    })
    
    socketRef.current.on('sessions', (sessionsData) => {
      setSessions(sessionsData)
      if (sessionsData.length > 0) {
        // Find the current session based on the isCurrent flag from server
        const currentSessionFromServer = sessionsData.find(s => s.isCurrent);
        if (currentSessionFromServer) {
          setCurrentSession(currentSessionFromServer);
          setCurrentFlag(currentSessionFromServer.flagColor);
          setIsRaceActive(currentSessionFromServer.isRaceActive === 'active');
        } else {
          // Fallback to first session if no current session is set
          setCurrentSession(sessionsData[0]);
          setCurrentFlag(sessionsData[0]?.flagColor || 'green');
          setIsRaceActive(false);
        }
      } else {
        setCurrentSession(null);
        setCurrentFlag('green');
        setIsRaceActive(false);
      }
    })
    
    socketRef.current.on('error', ({ message }) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      })
    })
    
    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [toast])

  // Handle race start
  /*const handleStartRace = () => {
    startRace()
    updateRaceStatus({
      ...raceStatus,
      currentFlag: 'green',
      isActive: true,
      startTime: new Date().toISOString(),
    })
    toast({
      title: "Race Started",
      description: "The race has begun with a green flag.",
    })
  }*/
  const handleStartRace = () => {
    socketRef.current?.emit('activate_first_session_race')
    toast({
      title: "Race Started",
      description: "The race has begun with a green flag.",
    })
  }

  // Handle race finish
  /*const handleFinishRace = () => {
    finishRace()
    updateRaceStatus({
      ...raceStatus,
      currentFlag: 'checkered',
      isActive: false,
      endTime: new Date().toISOString(),
    })
    toast({
      title: "Race Finished",
      description: "The race has ended with a checkered flag.",
    })
  }*/
  const handleFinishRace = () => {
    socketRef.current?.emit('delete_first_session_if_active')
    toast({
      title: "Race Finished",
      description: "The race has ended and session deleted.",
    })
  }

  const handleSetCurrentSession = (sessionId) => {
    // Connect to front-desk namespace to set current session
    const frontDeskSocket = io('http://localhost:5001/front-desk');
    frontDeskSocket.emit('set_current_race', sessionId);
    
    toast({
      title: "Session Set",
      description: "Current session has been updated",
    });
    
    // Disconnect after setting session
    setTimeout(() => {
      frontDeskSocket.disconnect();
    }, 1000);
  }

  const handleSetRaceMode = (mode) => {
    setRaceMode(mode)
  }

  // Handle flag changes
  /*const handleFlagChange = (flag) => {
    if (!isRaceActive && flag !== 'green') {
      toast({
        variant: "destructive",
        title: "Cannot Change Flag",
        description: "The race must be active to change flags.",
      })
      return
    }

    updateRaceStatus({
      ...raceStatus,
      currentFlag: flag,
    })

    const flagMessages = {
      green: "Track is clear and safe",
      yellow: "Caution - Hazard on track",
      red: "Danger - Race stopped",
      checkered: "Race finished",
    }

    toast({
      title: `Flag Changed to ${flag.charAt(0).toUpperCase() + flag.slice(1)}`,
      description: flagMessages[flag],
    })
  }*/
  const handleFlagChange = (flag) => {
    socketRef.current?.emit('change_first_session_flag_color', flag)
  
    const flagMessages = {
      green: "Track is clear and safe",
      yellow: "Caution - Hazard on track",
      red: "Danger - Race stopped",
      checkered: "Race finished",
    }
  
    toast({
      title: `Flag Changed to ${flag.charAt(0).toUpperCase() + flag.slice(1)}`,
      description: flagMessages[flag],
    })
  }
/*
  // Handle session creation
  const handleCreateSession = (e) => {
    e.preventDefault()
    if (!newSession.name.trim()) {
      toast({
        title: "Error",
        description: "Session name cannot be empty",
        variant: "destructive"
      });
      return;
    }
    
    // Connect to front-desk namespace to create session
    const frontDeskSocket = io('http://localhost:5001/front-desk');
    const sessionId = Date.now().toString();
    
    frontDeskSocket.emit('create_session', sessionId, newSession.name, newSession.type, newSession.duration);
    
    setNewSession({ name: '', type: 'Practice', duration: 1800 })
    
    toast({
      title: "Session Created",
      description: `${newSession.name} has been created successfully`,
    });
    
    // Disconnect after creating session
    setTimeout(() => {
      frontDeskSocket.disconnect();
    }, 1000);
  }
*/
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Race Control</h1>
        <p className="text-muted-foreground">
          Manage race sessions and control flags
        </p>
      </div>

      {/* Main Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Race Mode Controls */}
        <Card className="shadow-sm animate-slideUp">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Race Mode Controls</CardTitle>
            <CardDescription>
              Start and finish the race session
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleStartRace}
              className="w-full h-12 text-lg transition-transform active:scale-95"
              disabled={isRaceActive || currentFlag !== 'green'}
            >
              
              <Timer className="mr-2 h-5 w-5" />
              Start Race
            </Button>
            <Button
              onClick={handleFinishRace}
              variant="destructive"
              className="w-full h-12 text-lg transition-transform active:scale-95"
              disabled={!isRaceActive}
            >
              <Flag className="mr-2 h-5 w-5" />
              Finish Race
            </Button>
          </CardContent>
        </Card>

        {/* Flag Controls */}
        <Card className="shadow-sm animate-slideUp animation-delay-100">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Flag Controls</CardTitle>
            <CardDescription>
              Change race flags to indicate track conditions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => handleFlagChange('green')}
                variant="secondary"
                className={`h-12 transition-all duration-200 ${
                  currentFlag === 'green'
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-gray-100 hover:bg-green-500 hover:text-white'
                }`}
              >
                <Flag className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                Safe
              </Button>
              <Button
                onClick={() => handleFlagChange('yellow')}
                variant="secondary"
                className={`h-12 transition-all duration-200 ${
                  currentFlag === 'yellow'
                    ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                    : 'bg-gray-100 hover:bg-yellow-500 hover:text-white'
                }`}
              >
                <Flag className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                Hazard
              </Button>
              <Button
                onClick={() => handleFlagChange('red')}
                variant="secondary"
                className={`h-12 transition-all duration-200 ${
                  currentFlag === 'red'
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-gray-100 hover:bg-red-500 hover:text-white'
                }`}
              >
                <Flag className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                Danger
              </Button>
              <Button
                onClick={() => handleFlagChange('checkered')}
                variant="secondary"
                className={`h-12 transition-all duration-200 ${
                  currentFlag === 'checkered'
                    ? 'bg-gray-900 text-white hover:bg-gray-800'
                    : 'bg-gray-100 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <CheckSquare className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
                Finish
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status and Session Management Grid */}
      <div className="max-w-md mx-auto">

        {/* Current Race Status */}
        <Card className="shadow-sm animate-slideUp animation-delay-200">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Current Race Status</CardTitle>
            <CardDescription>
              View the current state of the race session
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">Status</span>
                <span className={isRaceActive ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}>
                  {isRaceActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="font-medium">Current Flag</span>
                <span className="capitalize font-semibold">{currentFlag}</span>
              </div>
              {currentSession && (
                <>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="font-medium">Current Session</span>
                    <span className="font-semibold">{currentSession.sessionName}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="font-medium">Session Type</span>
                    <span className="font-semibold">{currentSession.sessionType || 'Practice'}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="font-medium">Duration</span>
                    <span className="font-semibold">{Math.floor((currentSession.duration || 1800) / 60)} minutes</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="font-medium">Drivers</span>
                    <span className="font-semibold">{currentSession.drivers?.length || 0}</span>
                  </div>
                </>
              )}
              {!currentSession && (
                <div className="text-center py-4 text-gray-500">
                  <p>No session selected</p>
                  <p className="text-sm">Select a session from the list below</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Session Management */}
        {/*
        <Card className="shadow-sm animate-slideUp animation-delay-300">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Session Management</CardTitle>
            <CardDescription>
              Create and manage race sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSession} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Name</label>
                <input
                  type="text"
                  value={newSession.name}
                  onChange={(e) => setNewSession({ ...newSession, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Type</label>
                <select
                  value={newSession.type}
                  onChange={(e) => setNewSession({ ...newSession, type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                >
                  <option value="Practice">Practice</option>
                  <option value="Qualifying">Qualifying</option>
                  <option value="Race">Race</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration (seconds)</label>
                <input
                  type="number"
                  value={newSession.duration}
                  onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                  required
                />
              </div>
              <Button type="submit" className="w-full transition-transform active:scale-95">
                Create Session
              </Button>
            </form>

            {/* Current and Next Sessions */}
            <div className="mt-8 space-y-4">
              {/* Current Session Display */}
              {currentSession && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                  <h3 className="font-semibold text-lg text-blue-800">Current Session</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Name:</span> {currentSession.sessionName}</p>
                    <p><span className="font-medium">Type:</span> {currentSession.sessionType || 'Practice'}</p>
                    <p><span className="font-medium">Duration:</span> {Math.floor((currentSession.duration || 1800) / 60)} minutes</p>
                    <p><span className="font-medium">Status:</span> 
                      <span className={currentSession.isRaceActive === 'active' ? "text-green-600 font-semibold ml-1" : "text-gray-600 ml-1"}>
                        {currentSession.isRaceActive === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                    <p><span className="font-medium">Drivers:</span> {currentSession.drivers?.length || 0}</p>
                  </div>
                </div>
              )}

              {/* All Sessions List */}
              {sessions.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">All Sessions</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {sessions.map((session) => (
                      <div
                        key={session.sessionId}
                        className={`p-3 rounded-lg border ${
                          session.sessionId === currentSession?.sessionId
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{session.sessionName}</h4>
                            <p className="text-xs text-gray-600">
                              {session.sessionType || 'Practice'} • {Math.floor((session.duration || 1800) / 60)} min • {session.drivers?.length || 0} drivers
                            </p>
                            {session.sessionId === currentSession?.sessionId && (
                              <p className="text-xs text-blue-600 font-medium mt-1">✓ Current Session</p>
                            )}
                          </div>
                          {session.sessionId !== currentSession?.sessionId && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetCurrentSession(session.sessionId)}
                              className="text-xs"
                            >
                              Set Current
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>No sessions created yet</p>
                  <p className="text-sm">Create a session to get started</p>
                </div>
              )}
            </div>
            */}
          </CardContent>
        </Card>
        */}
      </div>
    </div>
  )
}

export default RaceControl 