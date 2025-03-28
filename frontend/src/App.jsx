import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useMockStore from './store/mockStore'
import Layout from './components/Layout'
import FrontDesk from './pages/FrontDesk'
import RaceControl from './pages/RaceControl'
import LapLineTracker from './pages/LapLineTracker'
import LeaderBoard from './pages/LeaderBoard'
import RaceFlags from './pages/RaceFlags'
import NextRace from './pages/NextRace'
import RaceCountdown from './pages/RaceCountdown'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import AccessKeyForm from './components/AccessKeyForm'
import RoleBasedRedirect from './components/RoleBasedRedirect'
import ProtectedRoute from './components/ProtectedRoute'
import { Toaster } from './components/ui/toaster'

function App() {
  const { isAuthenticated, userRole } = useMockStore()

  useEffect(() => {
    // Cleanup function
    return () => {
      console.log('App component unmounting');
    };
  }, []);

  if (!isAuthenticated) {
    return <AccessKeyForm />
  }

  return (
    <Router>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" replace /> : <AccessKeyForm />
        } />

        {/* Protected routes */}
        <Route element={<Layout />}>
          {/* Role-based redirect */}
          <Route index element={<RoleBasedRedirect />} />
          
          {/* Dashboard route (Admin only) */}
          <Route path="dashboard" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <Dashboard />
            </ProtectedRoute>
          } />

          {/* Front Desk routes */}
          <Route path="front-desk" element={
            <ProtectedRoute allowedRoles={['Front Desk', 'Admin']}>
              <FrontDesk />
            </ProtectedRoute>
          } />

          {/* Lap Tracker routes */}
          <Route path="lap-tracker" element={
            <ProtectedRoute allowedRoles={['Lap Tracker', 'Admin']}>
              <LapLineTracker />
            </ProtectedRoute>
          } />

          {/* Display routes */}
          <Route path="display" element={
            <ProtectedRoute allowedRoles={['Display', 'Admin']}>
              <LeaderBoard />
            </ProtectedRoute>
          } />

          {/* Race Control routes */}
          <Route path="race-control" element={
            <ProtectedRoute allowedRoles={['Race Control', 'Admin']}>
              <RaceControl />
            </ProtectedRoute>
          } />

          {/* Race Flags route */}
          <Route path="race-flags" element={
            <ProtectedRoute allowedRoles={['Race Control', 'Admin', 'Display']}>
              <RaceFlags />
            </ProtectedRoute>
          } />

          {/* Next Race route */}
          <Route path="next-race" element={
            <ProtectedRoute allowedRoles={['Front Desk', 'Admin', 'Display']}>
              <NextRace />
            </ProtectedRoute>
          } />

          {/* Race Countdown route */}
          <Route path="race-countdown" element={
            <ProtectedRoute allowedRoles={['Race Control', 'Admin', 'Display']}>
              <RaceCountdown />
            </ProtectedRoute>
          } />

          {/* Settings route (Admin only) */}
          <Route path="settings" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <Settings />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
      <Toaster />
    </Router>
  )
}

export default App