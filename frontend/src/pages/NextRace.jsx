import { useState, useEffect } from 'react'
import {io} from 'socket.io-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import {AlertCircle } from 'lucide-react'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import SERVER_CONFIG from '../config'

function NextRace() {
  const [nextRaceData, setNextRaceData] = useState(null)
  const [showPaddockMessage, setShowPaddockMessage] = useState(false)

  useEffect(() => {
    // Listen for next race updates
    const nextRaceSocket = io(`${SERVER_CONFIG.getServerUrl()}/next-race`, {
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Request initial next race data
    nextRaceSocket.emit('get_next_race');

    nextRaceSocket.on('update_next_race', (nextSession) => {
      if (nextSession === null) {
        setShowPaddockMessage(false);
        setNextRaceData({
          eventName: "No upcoming races",
          flagColor: null,
          entryList: [{
            id: "no-entries",
            carNumber: "N/A",
            driverName: "No entries available",
            status: 'awaiting drivers'
          }]
        });
        return;
      }
      setNextRaceData({
        eventName: nextSession.sessionName,
        flagColor: nextSession.flagColor || null,
        entryList: nextSession.drivers?.length ? nextSession.drivers.map(driver => ({
          id: driver.name,
          carNumber: driver.carNumber,
          driverName: driver.name,
          status: 'confirmed'
        })) : [{
          id: "no-entries",
          carNumber: "N/A",
          driverName: "No entries available",
          status: 'awaiting drivers'
        }]
      })
    })

    // Listen for race ended event from /race-control namespace
    const raceControlSocket = io(`${SERVER_CONFIG.getServerUrl()}/race-control`, {
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    raceControlSocket.on('get_first_session_active_status', () => {
      setShowPaddockMessage(true);
    });

    // Real-time flag color updates
    raceControlSocket.on('first_session_flag_color', ({ flagColor }) => {
      setNextRaceData(prev => ({ ...prev, flagColor }));
    });
    raceControlSocket.on('first_session_flag_changed', ({ color }) => {
      setNextRaceData(prev => ({ ...prev, flagColor: color }));
    });

    // Request current flag color on mount
    raceControlSocket.emit('get_first_session_flag_color');

    nextRaceSocket.on('proceed_to_paddock', () => {
      setShowPaddockMessage(true);
      if( nextRaceData === null){
        setShowPaddockMessage(false);
      }
    });

    nextRaceSocket.on('clear_when_start_next_race', () => {
      setShowPaddockMessage(false);
    })

    return () => {
      nextRaceSocket.off('update_next_race')
      nextRaceSocket.off('proceed_to_paddock')
      nextRaceSocket.off('clear_when_start_next_race')
      nextRaceSocket.disconnect()
      raceControlSocket.off('first_session_flag_color')
      raceControlSocket.off('first_session_flag_changed')
      raceControlSocket.disconnect()
    }
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
    
      {/* Paddock Message for Race Ended */}
      {showPaddockMessage && (
        <div className="w-full bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-4 mb-6 rounded-lg flex items-center gap-3 shadow">
          <AlertCircle className="h-6 w-6 text-yellow-600" />
          <span className="font-semibold text-lg">Race session ended. Please proceed to the paddock.</span>
        </div>
      )}
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Next Race</h1>
        <p className="text-muted-foreground">
          Upcoming race information and schedule
        </p>
      </div>

      {/* Main Grid */}
      <div >
        {/* Race Information */}
        <Card className="shadow-sm animate-slideUp">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Race Information</CardTitle>
            <CardDescription>Details about the upcoming race</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 ">
                <Label>Event Name</Label>
                <div className="text-2xl font-bold">{nextRaceData?.eventName}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Entry List */}
      <Card className="shadow-sm animate-slideUp animation-delay-200">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Entry List</CardTitle>
          <CardDescription>Registered participants for the next race</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Car #</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(nextRaceData?.entryList || []).map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.carNumber}</TableCell>
                  <TableCell>{entry.driverName}</TableCell>
                  <TableCell>
                    <Badge variant={entry.status === 'confirmed' ? 'default' : 'awaiting drivers'}>
                      {entry.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
 
      
    </div>
  )
}

export default NextRace 