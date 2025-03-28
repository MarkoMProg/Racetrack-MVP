import { useState, useEffect } from 'react';
import useMockStore from '../store/mockStore';
import { mockDrivers, mockLapTimes } from '../data/mockData';

function LapLineTracker() {
  // TODO: Replace with real store
  const { drivers, currentSession, recordLap } = useMockStore();
  
  // Local state for stoppers
  const [stoppers, setStoppers] = useState({});

  // TODO: Implement real-time lap tracking
  // This will be replaced with socket events and actual timing system
  const handleLap = (driverId) => {
    const timestamp = new Date().toLocaleTimeString();
    recordLap(driverId, timestamp);
    
    // Update local stopper state
    setStoppers(prev => ({
      ...prev,
      [driverId]: {
        lastLap: timestamp,
        lapCount: (prev[driverId]?.lapCount || 0) + 1
      }
    }));
  };

  // TODO: Implement real-time session updates
  // This will be replaced with socket events
  useEffect(() => {
    if (!currentSession) {
      return;
    }
    // Reset stoppers when session changes
    setStoppers({});
  }, [currentSession]);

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
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Current Session: {currentSession.name}</h2>
        <p className="text-gray-600">Type: {currentSession.type}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {drivers.map((driver) => (
          <div
            key={driver.id}
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold">
                #{driver.carNumber} - {driver.name}
              </h3>
              <span className="text-sm text-gray-500">{driver.class}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Last Lap:</span>
                <span className="font-medium">
                  {stoppers[driver.id]?.lastLap || 'No laps yet'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Lap Count:</span>
                <span className="font-medium">
                  {stoppers[driver.id]?.lapCount || 0}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleLap(driver.id)}
              className="mt-4 w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
            >
              Record Lap
            </button>
          </div>
        ))}
      </div>

      {/* Recent Lap Times */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Recent Lap Times</h2>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Driver
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lap Number
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {mockLapTimes.map((lap, index) => {
                const driver = drivers.find(d => d.id === lap.driverId);
                return (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {driver?.name || 'Unknown Driver'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lap.lapNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lap.time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(lap.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LapLineTracker; 