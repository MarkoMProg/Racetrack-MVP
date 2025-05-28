import { useState, useEffect } from 'react';
import { Users, Plus } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:5001'
  : window.location.origin;

const FrontDesk = () => {
  const [socket, setSocket] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('drivers');
  const [newDriverName, setNewDriverName] = useState('');
  const [newSessionName, setNewSessionName] = useState('');

  const { toast } = useToast();

  useEffect(() => {
    const socket = io(`${SOCKET_URL}/front-desk`, {
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Listen for session updates
    socket.on('sessions', (newSessions) => {
      setSessions(newSessions);
      setCurrentSession((prevSession) => {
        if (!prevSession) return null;
        return newSessions.find(s => s.sessionId === prevSession.sessionId) || null;
      });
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


  useEffect(() =>{
    console.log('Current',currentSession)
  },[currentSession])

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
    socket?.emit('add_driver', { sessionId: currentSession.sessionId, driverName: newDriverName });
    setNewDriverName('');
  };

  const handleRemoveDriver = (driverName) => {
    if (!currentSession) return;
    socket?.emit('remove_driver', { sessionId: currentSession.sessionId, driverName });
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
      type: 'Practice',
      duration: 1800
    };
    socket?.emit('create_session', sessionData.id, sessionData.name);
    setNewSessionName('');
  };

  const handleDeleteSession = (sessionId) => {
    socket?.emit('delete_session', sessionId);
  };

  const handleSetCurrentSession = (sessionId) => {
    socket?.emit('set_current_race', sessionId);
    // Find the session in the current sessions list and set it as current
    const session = sessions.find(s => s.sessionId === sessionId);
    if (session) {
      setCurrentSession(session);
    }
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
                  />
                  <Button type="submit">Add</Button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {currentSession?.drivers?.length > 0 ? (
                currentSession.drivers.map((driver) => (
                  <div
                    key={`driver-${driver.name}`}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <Users className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <p className="font-medium">{driver.name}</p>
                        <p className="text-sm text-gray-500">#{driver.carNumber}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveDriver(driver.name)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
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
              <form onSubmit={handleCreateSession} className="mb-6">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={newSessionName}
                    onChange={(e) => setNewSessionName(e.target.value)}
                    placeholder="Enter session name"
                    className="flex-1"
                  />
                  <Button type="submit">Add</Button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={`session-${session.sessionId}`}
                  className={`p-4 rounded-lg ${
                    session.sessionId === currentSession?.sessionId
                      ? 'bg-blue-50 border border-blue-200'
                      : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-blue-800">{session.sessionName}</h3>
                      <p className="text-sm text-blue-700">{session.type || 'Practice'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.sessionId !== currentSession?.sessionId && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSetCurrentSession(session.sessionId)}
                        >
                          Set Current
                        </Button>
                      )}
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
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FrontDesk; 