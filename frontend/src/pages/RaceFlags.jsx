import { useEffect, useRef } from 'react'
import { Maximize2 } from 'lucide-react'
import useMockStore from '../store/mockStore'

export default function RaceFlags() {
  const containerRef = useRef(null)
  const { raceStatus } = useMockStore()
  const currentFlag = raceStatus.currentFlag || 'green'

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = 'auto'
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const getFlagStyle = () => {
    switch (currentFlag) {
      case 'green':
        return 'bg-green-500'
      case 'yellow':
        return 'bg-yellow-500'
      case 'red':
        return 'bg-red-500'
      case 'checkered':
        return 'bg-white [background-image:linear-gradient(45deg,#000_25%,transparent_25%,transparent_50%,#000_50%,#000_75%,transparent_75%,transparent),linear-gradient(-45deg,#000_25%,transparent_25%,transparent_50%,#000_50%,#000_75%,transparent_75%,transparent)] [background-size:100px_100px]'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div 
      ref={containerRef} 
      className="min-h-screen relative animate-fadeIn"
    >
      {/* Fullscreen Toggle Button */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-50"
      >
        <Maximize2 className="h-6 w-6" />
      </button>

      {/* Flag Display */}
      <div className={`h-screen w-full ${getFlagStyle()} transition-colors duration-500`}>
        {/* Flag Name (only visible in windowed mode) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/20 text-xl font-bold uppercase">
          {currentFlag} flag
        </div>
      </div>
    </div>
  )
} 