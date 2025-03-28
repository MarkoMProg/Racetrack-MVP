import { Flag } from 'lucide-react'

export default function Logo({ className = '', showText = true, size = 'default' }) {
  const sizes = {
    default: {
      icon: 'h-8 w-8',
      text: 'text-2xl'
    },
    large: {
      icon: 'h-12 w-12 md:h-16 md:w-16',
      text: 'text-4xl md:text-6xl'
    }
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Flag className={`${sizes[size].icon} text-primary`} />
      {showText && (
        <h1 className={`${sizes[size].text} font-bold text-foreground`}>
          RaceTrack
        </h1>
      )}
    </div>
  )
} 