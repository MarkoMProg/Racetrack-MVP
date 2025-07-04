import { useState, useEffect, useRef } from 'react';
import { Users, Plus, Edit, Trash2, Check, X } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { io } from 'socket.io-client';
import SERVER_CONFIG from '../config';

const FrontDesk = () => {
  const [socket, setSocket] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('drivers');
  const [newDriverName, setNewDriverName] = useState('');
  const [newSessionName, setNewSessionName] = useState('');
  const [editingDriver, setEditingDriver] = useState(null);
  const [editDriverName, setEditDriverName] = useState('');
  const [newCarNumber, setNewCarNumber] = useState('');
  const [editCarNumber, setEditCarNumber] = useState('');
  const [newSessionType, setNewSessionType] = useState('Practice');
  const [newSessionDuration, setNewSessionDuration] = useState(1800);
  const [editingSession, setEditingSession] = useState(null);
  const [editSessionName, setEditSessionName] = useState('');
  const [editSessionType, setEditSessionType] = useState('Practice');
  const [editSessionDuration, setEditSessionDuration] = useState(1800);

  const { toast } = useToast();

  useEffect(() => {
    const socket = io(`${SERVER_CONFIG.getServerUrl()}/front-desk`, {
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Listen for session updates
    socket.on('sessions', (newSessions) => {
      setSessions(newSessions);
      
      // Find the current session based on the isCurrent flag from server
      const currentSessionFromServer = newSessions.find(s => s.isCurrent);
      if (currentSessionFromServer) {
        setCurrentSession(currentSessionFromServer);
      } else {
        // If no current session is set, look for a session with green flag (safe)
        const safeSession = newSessions.find(s => s.flagColor === 'green');
        if (safeSession) {
          setCurrentSession(safeSession);
        } else if (newSessions.length > 0) {
          // Fallback to first session if no current session is set
          setCurrentSession(newSessions[0]);
        } else {
          setCurrentSession(null);
        }
      }
    });

    // Listen for errors
    socket.on('error', ({ message }) => {
      setError(message);
    });
    setSocket(socket);
    return () => {
      socket.off('sessions');
      socket.off('error');
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: "destructive"
      });
      setError(null);
    }
  }, [error, toast]);

  const handleAddDriver = (e) => {
    e.preventDefault();
    if (!currentSession) {
      toast({
        title: "Error",
        description: "Please select a current session first",
        variant: "destructive"
      });
      return;
    }
    if (!newDriverName.trim()) {
      toast({
        title: "Error",
        description: "Driver name cannot be empty",
        variant: "destructive"
      });
      return;
    }
    
    socket?.emit('add_driver', { 
      sessionId: currentSession.sessionId, 
      driverName: newDriverName.trim()
    });
    setNewDriverName('');
    
    toast({
      title: "Driver Added",
      description: `${newDriverName.trim()} has been added with a random car number`,
    });
  };

  const handleRemoveDriver = (driverName) => {
    if (!currentSession) return;
    socket?.emit('remove_driver', { sessionId: currentSession.sessionId, driverName });
    
    toast({
      title: "Driver Removed",
      description: `${driverName} has been removed from the session`,
    });
  };

  const handleEditDriver = (e) => {
    e.preventDefault();
    if (!currentSession || !editingDriver) return;
    if (!editDriverName.trim()) {
      toast({
        title: "Error",
        description: "Driver name cannot be empty",
        variant: "destructive"
      });
      return;
    }
    
    // Validate car number if provided
    const carNumber = editCarNumber.trim() ? parseInt(editCarNumber.trim()) : null;
    if (carNumber !== null && (isNaN(carNumber) || carNumber < 1 || carNumber > 8)) {
      toast({
        title: "Error",
        description: "Car number must be between 1 and 8",
        variant: "destructive"
      });
      return;
    }
    
    // Check if the car number is already taken by another driver
    if (carNumber !== null && carNumber !== editingDriver.carNumber) {
      const isCarNumberTaken = currentSession.drivers.some(
        driver => driver.carNumber === carNumber && driver.name !== editingDriver.name
      );
      if (isCarNumberTaken) {
        toast({
          title: "Car Number Already Taken",
          description: `Car #${carNumber} is already assigned to another driver`,
          variant: "destructive"
        });
        return;
      }
    }
    
    socket?.emit('edit_driver', { 
      sessionId: currentSession.sessionId, 
      oldDriverName: editingDriver.name, 
      newDriverName: editDriverName.trim(),
      newCarNumber: carNumber
    });
    setEditingDriver(null);
    setEditDriverName('');
    setEditCarNumber('');
    
    toast({
      title: "Driver Updated",
      description: `${editingDriver.name} has been updated successfully`,
    });
  };

  const startEditDriver = (driver) => {
    setEditingDriver(driver);
    setEditDriverName(driver.name);
    setEditCarNumber(driver.carNumber.toString());
  };

  const cancelEditDriver = () => {
    setEditingDriver(null);
    setEditDriverName('');
    setEditCarNumber('');
  };

  const getAvailableCarNumbers = () => {
    if (!currentSession) return [];
    const usedCarNumbers = currentSession.drivers.map(d => d.carNumber);
    return Array.from({ length: 8 }, (_, i) => i + 1).filter(num => 
      !usedCarNumbers.includes(num) || num === editingDriver?.carNumber
    );
  };

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (!newSessionName.trim()) {
      toast({
        title: "Error",
        description: "Session name cannot be empty",
        variant: "destructive"
      });
      return;
    }
    const sessionData = {
      id: Date.now().toString(),
      name: newSessionName,
      type: newSessionType,
      duration: newSessionDuration
    };
    socket?.emit('create_session', sessionData.id, sessionData.name, sessionData.type, sessionData.duration);
    setNewSessionName('');
    setNewSessionType('Practice');
    setNewSessionDuration(1800);
    
    toast({
      title: "Session Created",
      description: `${newSessionName} has been created successfully`,
    });
  };

  const handleDeleteSession = (sessionId) => {
    const session = sessions.find(s => s.sessionId === sessionId);
    socket?.emit('delete_session', sessionId);
    
    if (session) {
      toast({
        title: "Session Deleted",
        description: `${session.sessionName} has been deleted`,
      });
    }
  };

  const handleSetCurrentSession = (sessionId) => {
    socket?.emit('set_current_race', sessionId);
    
    toast({
      title: "Session Set",
      description: "Current session has been updated",
    });
  };

  const handleUpdateSession = (e) => {
    e.preventDefault();
    if (!editingSession) return;
    if (!editSessionName.trim()) {
      toast({
        title: "Error",
        description: "Session name cannot be empty",
        variant: "destructive"
      });
      return;
    }
    
    socket?.emit('update_session', {
      sessionId: editingSession.sessionId,
      sessionName: editSessionName.trim(),
      sessionType: editSessionType,
      duration: editSessionDuration
    });
    setEditingSession(null);
    setEditSessionName('');
    setEditSessionType('Practice');
    setEditSessionDuration(1800);
    
    toast({
      title: "Session Updated",
      description: `${editSessionName} has been updated successfully`,
    });
  };

  const startEditSession = (session) => {
    setEditingSession(session);
    setEditSessionName(session.sessionName);
    setEditSessionType(session.sessionType || 'Practice');
    setEditSessionDuration(session.duration || 1800);
  };

  const cancelEditSession = () => {
    setEditingSession(null);
    setEditSessionName('');
    setEditSessionType('Practice');
    setEditSessionDuration(1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Front Desk</h1>
        <p className="text-muted-foreground">
          Manage drivers and race sessions
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Drivers Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-semibold">Drivers</h2>
                <p className="text-sm text-gray-500 mt-1">Current session drivers</p>
              </div>
              <button 
                onClick={() => setActiveTab('drivers')}
                className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Driver
              </button>
            </div>

            {activeTab === 'drivers' && (
              <form onSubmit={handleAddDriver} className="mb-6">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={newDriverName}
                    onChange={(e) => setNewDriverName(e.target.value)}
                    placeholder="Enter driver name"
                    className="flex-1"
                    disabled={currentSession?.isRaceActive === 'active' || currentSession?.flagColor === 'green'}
                  />
                  <Button type="submit" disabled={currentSession?.isRaceActive === 'active' || currentSession?.flagColor === 'green'}>
                    Add Driver
                  </Button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {currentSession?.isRaceActive === 'active' 
                    ? 'Cannot add drivers during active race' 
                    : currentSession?.flagColor === 'green'
                    ? 'Cannot add drivers when session is marked as safe'
                    : 'Car numbers will be randomly assigned automatically'
                  }
                </p>
              </form>
            )}

            <div className="space-y-4">
              {!currentSession ? (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No active session</h3>
                  <p className="mt-1 text-sm text-gray-500">All sessions are currently marked as safe and ready to start.</p>
                </div>
              ) : currentSession?.drivers?.length > 0 ? (
                currentSession.drivers.map((driver) => (
                  <div
                    key={`driver-${driver.name}`}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    {editingDriver?.name === driver.name ? (
                      <form onSubmit={handleEditDriver} className="flex items-center gap-2 flex-1">
                        <Input
                          type="text"
                          value={editDriverName}
                          onChange={(e) => setEditDriverName(e.target.value)}
                          placeholder="Driver name"
                          className="flex-1"
                        />
                        <select
                          value={editCarNumber}
                          onChange={(e) => setEditCarNumber(e.target.value)}
                          className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {getAvailableCarNumbers().map(num => (
                            <option key={num} value={num}>
                              #{num}
                            </option>
                          ))}
                        </select>
                        <Button type="submit" size="sm">Save</Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          onClick={cancelEditDriver}
                        >
                          Cancel
                        </Button>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center">
                          <Users className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <p className="font-medium">{driver.name}</p>
                            <p className="text-sm text-gray-500">#{driver.carNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEditDriver(driver)}
                            disabled={currentSession?.isRaceActive === 'active' || currentSession?.flagColor === 'green'}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleRemoveDriver(driver.name)}
                            disabled={currentSession?.isRaceActive === 'active' || currentSession?.flagColor === 'green'}
                          >
                            Remove
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No drivers</h3>
                  <p className="mt-1 text-sm text-gray-500">Get started by adding a new driver.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sessions Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-semibold">Sessions</h2>
                <p className="text-sm text-gray-500 mt-1">Current and upcoming race sessions</p>
              </div>
              <button 
                onClick={() => setActiveTab('sessions')}
                className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Session
              </button>
            </div>

            {activeTab === 'sessions' && (
              <form onSubmit={handleCreateSession} className="mb-6 space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={newSessionName}
                    onChange={(e) => setNewSessionName(e.target.value)}
                    placeholder="Enter session name"
                    className="flex-1"
                  />
                  <select
                    value={newSessionType}
                    onChange={(e) => setNewSessionType(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Practice">Practice</option>
                    <option value="Qualifying">Qualifying</option>
                    <option value="Race">Race</option>
                  </select>
                  <Input
                    type="number"
                    min="300"
                    max="7200"
                    step="300"
                    value={newSessionDuration}
                    onChange={(e) => setNewSessionDuration(parseInt(e.target.value))}
                    placeholder="Duration (seconds)"
                    className="w-32"
                  />
                  <Button type="submit">Add Session</Button>
                </div>
                <p className="text-sm text-gray-500">
                  Duration: {Math.floor(newSessionDuration / 60)} minutes
                </p>
              </form>
            )}

            {/* Current Session Section */}
            <div className="mb-6">
              <h3 className="text-md font-semibold text-gray-800 mb-3">Current Session</h3>
              {currentSession && currentSession.flagColor === 'green'  ? (
                <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-green-800">{currentSession.sessionName}</h4>
                      <p className="text-sm text-green-700">{currentSession.sessionType || 'Practice'}</p>
                      <p className="text-xs text-gray-500">
                        Duration: {Math.floor((currentSession.duration || 1800) / 60)} minutes
                      </p>
                      <p className="text-xs text-green-600 font-medium mt-1">
                        Status: {currentSession.isRaceActive === 'active' ? 'Race in Progress' : 'Ready to Start'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {currentSession.isRaceActive !== 'active' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEditSession(currentSession)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteSession(currentSession.sessionId)}
                          >
                            Delete
                          </Button>
                        </>
                      )}
                      {currentSession.isRaceActive === 'active' && (
                        <span className="text-xs text-green-600 font-medium px-2 py-1 bg-green-100 rounded">
                          Race Active - No Editing
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <div className="mx-auto h-8 w-8 text-gray-400 mb-2">
                    <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-500">No current session</p>
                  <p className="text-xs text-gray-400">Mark a session as safe in Race Control to make it current</p>
                </div>
              )}
            </div>

            {/* Upcoming Races Section */}
            <div>
              <h3 className="text-md font-semibold text-gray-800 mb-3">Upcoming Races</h3>
              <div className="space-y-4">
                {sessions.filter(session => session.flagColor !== 'green' && session.isRaceActive !== 'active').length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <div className="mx-auto h-8 w-8 text-gray-400 mb-2">
                      <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-500">No upcoming races</p>
                    <p className="text-xs text-gray-400">All sessions are currently marked as safe</p>
                  </div>
                ) : (
                  sessions
                    .filter(session => session.flagColor !== 'green')
                    .map((session) => (
                  <div
                    key={`session-${session.sessionId}`}
                    className="p-4 rounded-lg bg-gray-50"
                  >
                    {editingSession?.sessionId === session.sessionId ? (
                      <form onSubmit={handleUpdateSession} className="space-y-3">
                        <div className="flex gap-2">
                          <Input
                            type="text"
                            value={editSessionName}
                            onChange={(e) => setEditSessionName(e.target.value)}
                            placeholder="Session name"
                            className="flex-1"
                          />
                          <select
                            value={editSessionType}
                            onChange={(e) => setEditSessionType(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Practice">Practice</option>
                            <option value="Qualifying">Qualifying</option>
                            <option value="Race">Race</option>
                          </select>
                          <Input
                            type="number"
                            min="300"
                            max="7200"
                            step="300"
                            value={editSessionDuration}
                            onChange={(e) => setEditSessionDuration(parseInt(e.target.value))}
                            placeholder="Duration"
                            className="w-32"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button type="submit" size="sm">Save</Button>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={cancelEditSession}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-medium text-gray-800">{session.sessionName}</h4>
                            <p className="text-sm text-gray-700">{session.sessionType || 'Practice'}</p>
                            <p className="text-xs text-gray-500">
                              Duration: {Math.floor((session.duration || 1800) / 60)} minutes
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetCurrentSession(session.sessionId)}
                            >
                              Set Current
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startEditSession(session)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteSession(session.sessionId)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FrontDesk; 