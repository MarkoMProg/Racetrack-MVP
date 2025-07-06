import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Maximize2 } from 'lucide-react';
import { io } from 'socket.io-client'
import SERVER_CONFIG from '../config'

export default function RaceCountdown() {
  const containerRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  // const [sessionData, setSessionData] = useState(null); // Not used
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to race control namespace
    socketRef.current = io(`${SERVER_CONFIG.getServerUrl()}/race-control`);
    
    // Cleanup on unmount
    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    socketRef.current.on('race_tick', (remainingTime) => {
      const seconds = Math.max(0, Math.floor(remainingTime / 1000));
      setTimeLeft(seconds);
      setIsRunning(seconds > 0);
    });

    socketRef.current.on('first_session_race_activated', () => {
      setIsRunning(true);
      // setRaceStatus('active'); // Not used
    });

    socketRef.current.on('first_session_deleted', () => {
      setIsRunning(false);
      // setRaceStatus('ended'); // Not used
      setTimeLeft(0);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);
  const formatTime = (seconds) => {
    if (seconds <= 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="min-h-screen bg-black text-white relative animate-fadeIn"
    >
      {/* Fullscreen Toggle Button */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-50"
      >
        <Maximize2 className="h-6 w-6" />
      </button>

      {/* Main Content */}
      <div className="h-screen flex flex-col items-center justify-center p-4">
        {/* Session Info */}
        {/* <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-white/80">
            {sessionData?.name || 'Race Session'}
          </h2>
          <p className="text-lg text-white/60">
            {sessionData?.type || 'Session Type'}
          </p>
        </div> */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-white/80">
            Race Session
          </h2>
          <p className="text-lg text-white/60">
            Session Type
          </p>
        </div>

        {/* Countdown Display */}
        <div className="relative">
          <div className="text-[12rem] font-bold font-mono tracking-tight">
            {formatTime(timeLeft)}
          </div>
          {timeLeft === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-4xl font-bold text-green-500 animate-pulse">
                RACE IN PROGRESS
              </div>
            </div>
          )}
        </div>

        {/* Status Indicator */}
        <div className="mt-8">
          <div className={`px-6 py-2 rounded-full text-lg font-medium ${
            isRunning 
              ? 'bg-green-500/20 text-green-400' 
              : timeLeft === 0
                ? 'bg-green-500/20 text-green-400'
                : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {timeLeft === 0 
              ? 'RACE IN PROGRESS' 
              : isRunning 
                ? 'COUNTDOWN ACTIVE' 
                : 'PAUSED'}
          </div>
        </div>

        {/* Background Animation */}
        <div className="absolute inset-0 -z-10">
          <div className={`absolute inset-0 transition-opacity duration-1000 ${
            timeLeft <= 30 ? 'bg-red-500/5' : 'bg-transparent'
          }`} />
          <div className={`absolute inset-0 transition-opacity duration-1000 ${
            timeLeft <= 10 ? 'bg-red-500/10' : 'bg-transparent'
          }`} />
        </div>
      </div>
    </div>
  );
} 