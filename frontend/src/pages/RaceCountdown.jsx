import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Maximize2 } from 'lucide-react';
import useMockStore from '../store/mockStore';

export default function RaceCountdown() {
  const containerRef = useRef(null);
  const { raceStatus, updateRaceStatus } = useMockStore();
  const [timeLeft, setTimeLeft] = useState(raceStatus.timeRemaining || 0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    let timer;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            updateRaceStatus({ isActive: false });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, updateRaceStatus]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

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
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-white/80">
            {raceStatus.currentSession?.name || 'Race Session'}
          </h2>
          <p className="text-lg text-white/60">
            {raceStatus.currentSession?.type || 'Session Type'}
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