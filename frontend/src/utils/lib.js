import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Utility function to merge Tailwind classes
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Format time in MM:SS format
export function formatTime(seconds) {
  if (!seconds && seconds !== 0) return '--:--'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Race mode types and their corresponding colors
export const RACE_MODES = {
  SAFE: 'safe',
  HAZARD: 'hazard',
  DANGER: 'danger'
}

// Access roles and their permissions
export const ROLES = {
  ADMIN: 'Admin',
  RACE_CONTROL: 'Race Control',
  FRONT_DESK: 'Front Desk',
  LAP_TRACKER: 'Lap Tracker',
  DISPLAY: 'Display'
}

// Role permissions mapping
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    '/dashboard',
    '/race-control',
    '/front-desk',
    '/lap-tracker',
    '/display',
    '/next-race',
    '/race-countdown',
    '/race-flags',
    '/settings'
  ],
  [ROLES.RACE_CONTROL]: [
    '/race-control',
    '/display',
    '/race-flags'
  ],
  [ROLES.FRONT_DESK]: [
    '/front-desk',
    '/next-race'
  ],
  [ROLES.LAP_TRACKER]: [
    '/lap-tracker',
    '/display'
  ],
  [ROLES.DISPLAY]: [
    '/display',
    '/next-race',
    '/race-countdown',
    '/race-flags'
  ]
}

// Access keys storage
let ACCESS_KEYS = {
  'admin123': ROLES.ADMIN,
  'race123': ROLES.RACE_CONTROL,
  'desk123': ROLES.FRONT_DESK,
  'lap123': ROLES.LAP_TRACKER,
  'display123': ROLES.DISPLAY
}

// Simulate access key validation with delay
export async function validateAccessKey(key) {
  await new Promise(resolve => setTimeout(resolve, 500))
  const role = ACCESS_KEYS[key]
  if (role) {
    return {
      isValid: true,
      role: role,
      permissions: ROLE_PERMISSIONS[role]
    }
  }
  return {
    isValid: false,
    role: null,
    permissions: []
  }
}

// Admin functions for managing access keys
export async function updateAccessKey(oldKey, newKey, role) {
  if (ACCESS_KEYS[oldKey]) {
    delete ACCESS_KEYS[oldKey]
    ACCESS_KEYS[newKey] = role
    return true
  }
  return false
}

export function getAllAccessKeys() {
  return Object.entries(ACCESS_KEYS).map(([key, role]) => ({
    key,
    role
  }))
}

// Format lap time in MM:SS.mmm format
export function formatLapTime(ms) {
  if (!ms && ms !== 0) return '---.---'
  const seconds = Math.floor(ms / 1000)
  const milliseconds = ms % 1000
  return `${seconds.toString().padStart(3, '0')}.${milliseconds.toString().padStart(3, '0')}`
}

// Check if the browser supports fullscreen mode
export function canFullscreen() {
  return document.fullscreenEnabled || 
         document.webkitFullscreenEnabled || 
         document.mozFullScreenEnabled ||
         document.msFullscreenEnabled
}

// Toggle fullscreen mode
export function toggleFullscreen(element) {
  if (!document.fullscreenElement) {
    if (element.requestFullscreen) {
      element.requestFullscreen()
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen()
    } else if (element.mozRequestFullScreen) {
      element.mozRequestFullScreen()
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen()
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    }
  }
}

// Sort drivers by best lap time
export const sortDriversByBestLap = (drivers, lapTimes) => {
  return [...drivers].sort((a, b) => {
    const aLaps = lapTimes[a.id] || []
    const bLaps = lapTimes[b.id] || []
    const aBest = aLaps.length ? Math.min(...aLaps) : Infinity
    const bBest = bLaps.length ? Math.min(...bLaps) : Infinity
    return aBest - bBest
  })
}

// Get ordinal suffix for numbers (1st, 2nd, 3rd, etc.)
export const getOrdinalSuffix = (n) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
} 