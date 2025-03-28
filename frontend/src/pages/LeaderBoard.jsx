import { useEffect, useState, useRef } from 'react'
import { formatTime, formatLapTime } from '../utils/lib'
import FullscreenButton from '../components/FullscreenButton'
import { Trophy, Timer, AlertCircle } from 'lucide-react'
import useMockStore from '../store/mockStore'
import { mockDrivers, mockLapTimes } from '../data/mockData'

export default function LeaderBoard() {
  const containerRef = useRef(null)
  const {
    currentSession,
    timeRemaining,
    drivers,
    raceMode
  } = useMockStore()

  // Local state for sorted drivers
  const [sortedDrivers, setSortedDrivers] = useState([])

  useEffect(() => {
    // Sort drivers by best lap time
    const sorted = [...drivers].sort((a, b) => {
      const timeA = a.bestLap || Infinity
      const timeB = b.bestLap || Infinity
      return timeA - timeB
    })

    setSortedDrivers(sorted)
  }, [drivers])

  if (!currentSession) {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Leaderboard</h1>
        <p className="text-gray-600">No active session</p>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gray-50">
      <FullscreenButton containerRef={containerRef} />

      {/* Header */}
      <header className="bg-white border-b">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-2xl font-semibold">Leader Board</h1>
            <div className="text-sm text-gray-500">{currentSession.name || 'No active session'}</div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Race Status */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Time Remaining</p>
                <p className="text-2xl font-mono font-bold mt-1">{formatTime(timeRemaining)}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <Timer className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Race Mode</p>
                <p className={`text-lg font-semibold mt-1 ${
                  raceMode === 'safe' ? 'text-green-600' :
                  raceMode === 'hazard' ? 'text-yellow-600' :
                  raceMode === 'danger' ? 'text-red-600' :
                  'text-gray-900'
                }`}>
                  {raceMode.toUpperCase()}
                </p>
              </div>
              <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                raceMode === 'safe' ? 'bg-green-100 text-green-600' :
                raceMode === 'hazard' ? 'bg-yellow-100 text-yellow-600' :
                raceMode === 'danger' ? 'bg-red-100 text-red-600' :
                'bg-gray-100 text-gray-600'
              }`}>
                <Trophy className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-semibold">Race Standings</h2>
                <p className="text-sm text-gray-500 mt-1">Live race positions and lap times</p>
              </div>
              <div className="text-sm text-gray-500">{drivers.length} Drivers</div>
            </div>

            {drivers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Car #</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Best Lap</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Laps</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedDrivers.map((driver, index) => (
                      <tr key={driver.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                            {driver.carNumber}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {driver.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {driver.bestLap || '--.---'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {driver.lapsCompleted || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-500">No drivers registered yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 