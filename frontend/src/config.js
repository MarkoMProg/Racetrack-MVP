// Server configuration
export const SERVER_CONFIG = {
  // In development, try to use the same host as the frontend
  // In production, use the same origin
  getServerUrl: () => {
    // Check if we're in production mode
    const isProduction = (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') || 
                        (typeof window !== 'undefined' && window.location.hostname !== 'localhost');
    
    if (isProduction) {
      return window.location.origin;
    }
    
    // In development, try to get the server host from environment or use localhost
    const serverHost = (typeof process !== 'undefined' && process.env?.VITE_SERVER_HOST) || 
                      window.location.hostname || 'localhost';
    const serverPort = (typeof process !== 'undefined' && process.env?.VITE_SERVER_PORT) || '5001';
    
    return `http://${serverHost}:${serverPort}`;
  }
};

export default SERVER_CONFIG; 