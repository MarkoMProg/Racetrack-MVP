// Server configuration
export const SERVER_CONFIG = {
  getServerUrl: () => {
    // Check if we're in production mode
    const isProduction = (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') || 
                        (typeof window !== 'undefined' && window.location.hostname !== 'localhost');
    
    if (isProduction) {
      return window.location.origin;
    }
    
    // Get the current hostname
    const currentHost = window.location.hostname;
    
    // Check if we're accessing via ngrok
    if (currentHost.includes('ngrok-free.app') || currentHost.includes('ngrok.io') || currentHost.includes('ngrok.app')) {
      // If frontend is accessed via ngrok, use the same ngrok URL for backend
      return `https://${currentHost}`;
    }
        
    // In development, always use localhost for the backend server
    const serverHost = (typeof process !== 'undefined' && process.env?.VITE_SERVER_HOST) || 'localhost';
    const serverPort = (typeof process !== 'undefined' && process.env?.VITE_SERVER_PORT) || '5001';
    
    return `http://${serverHost}:${serverPort}`;
  }
};

export default SERVER_CONFIG; 