import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import useAuthStore from './store/authStore'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import FrontDesk from './pages/FrontDesk'
import RaceControl from './pages/RaceControl'
import LapLineTracker from './pages/LapLineTracker'
import LeaderBoard from './pages/LeaderBoard'
import NextRace from './pages/NextRace'
import RaceCountdown from './pages/RaceCountdown'
import RaceFlags from './pages/RaceFlags'
import Settings from './pages/Settings'

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Dashboard on base route - no authentication required */}
          <Route path="/" element={
            <Layout>
              <Dashboard />
            </Layout>
          } />

          {/* Public routes - no authentication required */}
          <Route path="/leader-board" element={<LeaderBoard />} />
          <Route path="/next-race" element={<NextRace />} />
          <Route path="/race-countdown" element={<RaceCountdown />} />
          <Route path="/race-flags" element={<RaceFlags />} />

          {/* Protected routes - require authentication */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/front-desk" element={
            <ProtectedRoute>
              <Layout>
                <FrontDesk />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/race-control" element={
            <ProtectedRoute>
              <Layout>
                <RaceControl />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/lap-line-tracker" element={
            <ProtectedRoute>
              <Layout>
                <LapLineTracker />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App