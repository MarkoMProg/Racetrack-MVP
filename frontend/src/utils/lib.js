import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import SERVER_CONFIG from '../config'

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
    '/lap-line-tracker',
    '/leader-board',
    '/next-race',
    '/race-countdown',
    '/race-flags',
    '/settings'
  ],
  [ROLES.RACE_CONTROL]: [
    '/race-control',
    '/leader-board',
    '/race-flags'
  ],
  [ROLES.FRONT_DESK]: [
    '/front-desk',
    '/next-race'
  ],
  [ROLES.LAP_TRACKER]: [
    '/lap-line-tracker',
    '/leader-board'
  ],
  [ROLES.DISPLAY]: [
    '/leader-board',
    '/next-race',
    '/race-countdown',
    '/race-flags'
  ]
}

// Validate access key with backend API
export async function verifyAccessKey(accessKey) {
  try {
    const response = await fetch(`${SERVER_CONFIG.getServerUrl()}/api/auth/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accessKey }),
    });

    if (!response.ok) {
      // Try to extract error message, or fallback to status text
      const errorText = await response.text();
      console.error(`Server error ${response.status}: ${errorText}`);
      return {
        isValid: false,
        role: null,
        permissions: []
      };
    }

    const data = await response.json();

    if (data.isValid) {
      return {
        isValid: true,
        role: data.role,
        permissions: ROLE_PERMISSIONS[data.role] || []
      };
    } else {
      return {
        isValid: false,
        role: null,
        permissions: []
      };
    }

  } catch (error) {
    console.error('Authentication error:', error);
    return {
      isValid: false,
      role: null,
      permissions: []
    };
  }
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