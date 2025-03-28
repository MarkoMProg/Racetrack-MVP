import { useState } from 'react'
import { mockNextRace } from '../data/mockData'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Timer, Calendar, AlertCircle } from 'lucide-react'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'

function NextRace() {
  const [nextRaceData, setNextRaceData] = useState(mockNextRace)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Next Race</h1>
        <p className="text-muted-foreground">
          Upcoming race information and schedule
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Race Information */}
        <Card className="shadow-sm animate-slideUp">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Race Information</CardTitle>
            <CardDescription>Details about the upcoming race</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Event Name</Label>
                <div className="text-2xl font-bold">{nextRaceData.eventName}</div>
              </div>
              <div className="space-y-2">
                <Label>Track</Label>
                <div className="text-2xl font-bold">{nextRaceData.trackName}</div>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <div className="text-2xl font-bold">{nextRaceData.date}</div>
              </div>
              <div className="space-y-2">
                <Label>Start Time</Label>
                <div className="text-2xl font-bold">{nextRaceData.startTime}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weather Forecast */}
        <Card className="shadow-sm animate-slideUp animation-delay-100">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Weather Forecast</CardTitle>
            <CardDescription>Expected conditions for race day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Temperature</Label>
                <div className="text-2xl font-bold">{nextRaceData.weather.temperature}°C</div>
              </div>
              <div className="space-y-2">
                <Label>Conditions</Label>
                <div className="text-2xl font-bold">{nextRaceData.weather.conditions}</div>
              </div>
              <div className="space-y-2">
                <Label>Precipitation</Label>
                <div className="text-2xl font-bold">{nextRaceData.weather.precipitation}%</div>
              </div>
              <div className="space-y-2">
                <Label>Wind</Label>
                <div className="text-2xl font-bold">{nextRaceData.weather.windSpeed} km/h</div>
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
                <TableHead>Team</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {nextRaceData.entryList.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.carNumber}</TableCell>
                  <TableCell>{entry.driverName}</TableCell>
                  <TableCell>{entry.team}</TableCell>
                  <TableCell>{entry.class}</TableCell>
                  <TableCell>
                    <Badge variant={entry.status === 'confirmed' ? 'default' : 'secondary'}>
                      {entry.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card className="shadow-sm animate-slideUp animation-delay-300">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Event Schedule</CardTitle>
          <CardDescription>Detailed timeline for race day</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {nextRaceData.schedule.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 rounded-lg bg-muted">
                <div className="space-y-1">
                  <p className="font-medium">{event.name}</p>
                  <p className="text-sm text-muted-foreground">{event.time}</p>
                </div>
                <Badge variant="outline">{event.duration}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default NextRace 