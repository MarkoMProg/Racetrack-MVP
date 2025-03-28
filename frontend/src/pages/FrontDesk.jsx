import { useState } from 'react';
import useMockStore from '../store/mockStore';
import { Users, Timer, LayoutDashboard, Plus, CalendarRange, AlertCircle, X } from 'lucide-react';
import { mockDrivers } from '../data/mockData';

function FrontDesk() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newDriver, setNewDriver] = useState({ name: '', carNumber: '', class: 'Pro' });
  const [newSession, setNewSession] = useState({ name: '', duration: 300 }); // 5 minutes default
  const [error, setError] = useState('');
  
  // TODO: Replace with real store when implementing backend
  const { drivers, currentSession, nextSession, registerDriver, removeDriver, createSession } = useMockStore();

  // TODO: Implement real driver registration with backend
  const handleDriverSubmit = (e) => {
    e.preventDefault();
    setError(''); // Clear any previous errors
    
    if (newDriver.name && newDriver.carNumber) {
      try {
        registerDriver(newDriver);
        setNewDriver({ name: '', carNumber: '', class: 'Pro' });
      } catch (err) {
        setError('Failed to register driver');
      }
    }
  };

  // TODO: Implement real driver removal with backend
  const handleRemoveDriver = (driverId) => {
    try {
      removeDriver(driverId);
    } catch (err) {
      setError('Failed to remove driver');
    }
  };

  // TODO: Implement real session creation with backend
  const handleSessionSubmit = (e) => {
    e.preventDefault();
    if (newSession.name && newSession.duration) {
      try {
        createSession(newSession);
        setNewSession({ name: '', duration: 300 });
      } catch (err) {
        setError('Failed to create session');
      }
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Drivers Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-semibold">Registered Drivers</h2>
              <p className="text-sm text-gray-500 mt-1">All registered drivers for upcoming sessions</p>
            </div>
            <button 
              onClick={() => setActiveTab('drivers')}
              className="flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Driver
            </button>
          </div>

          {drivers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Car #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver Name</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {drivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                          {driver.carNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{driver.name}</div>
                        <div className="text-sm text-gray-500">{driver.class}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleRemoveDriver(driver.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No drivers</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding a new driver.</p>
            </div>
          )}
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

          <div className="space-y-4">
            {currentSession && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">Current Session</h3>
                    <p className="text-sm text-blue-700">{currentSession.name}</p>
                  </div>
                  <Timer className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            )}

            {nextSession && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-gray-800">Next Session</h3>
                    <p className="text-sm text-gray-700">{nextSession.name}</p>
                  </div>
                  <CalendarRange className="h-5 w-5 text-gray-600" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDriversForm = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Add New Driver</h2>
        <button
          onClick={() => setActiveTab('dashboard')}
          className="text-gray-400 hover:text-gray-500"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleDriverSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Driver Name
          </label>
          <input
            type="text"
            id="name"
            value={newDriver.name}
            onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="carNumber" className="block text-sm font-medium text-gray-700">
            Car Number
          </label>
          <input
            type="text"
            id="carNumber"
            value={newDriver.carNumber}
            onChange={(e) => setNewDriver({ ...newDriver, carNumber: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="class" className="block text-sm font-medium text-gray-700">
            Class
          </label>
          <select
            id="class"
            value={newDriver.class}
            onChange={(e) => setNewDriver({ ...newDriver, class: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="Pro">Pro</option>
            <option value="Amateur">Amateur</option>
          </select>
        </div>

        {error && (
          <div className="flex items-center text-red-600 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Register Driver
          </button>
        </div>
      </form>
    </div>
  );

  const renderSessionsForm = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Add New Session</h2>
        <button
          onClick={() => setActiveTab('dashboard')}
          className="text-gray-400 hover:text-gray-500"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSessionSubmit} className="space-y-4">
        <div>
          <label htmlFor="sessionName" className="block text-sm font-medium text-gray-700">
            Session Name
          </label>
          <input
            type="text"
            id="sessionName"
            value={newSession.name}
            onChange={(e) => setNewSession({ ...newSession, name: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
            Duration (seconds)
          </label>
          <input
            type="number"
            id="duration"
            value={newSession.duration}
            onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            required
          />
        </div>

        {error && (
          <div className="flex items-center text-red-600 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create Session
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Front Desk</h1>
        <p className="text-gray-600">Manage drivers and sessions</p>
      </div>

      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'drivers' && renderDriversForm()}
      {activeTab === 'sessions' && renderSessionsForm()}
    </div>
  );
}

export default FrontDesk; 