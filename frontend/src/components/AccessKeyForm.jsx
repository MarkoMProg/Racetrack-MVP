import { useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { AlertCircle } from 'lucide-react'
import useMockStore from '../store/mockStore'

export default function AccessKeyForm() {
  const [accessKey, setAccessKey] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const authenticate = useMockStore(state => state.authenticate)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    try {
      const success = authenticate(accessKey)
      if (!success) {
        setError('Invalid access key')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-2">
          RaceTrack
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Race Management System
        </p>
      </div>

      {/* Sign In Box */}
      <div className="w-full max-w-md bg-card rounded-xl p-6 md:p-8 shadow-lg border">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-foreground mb-2">Sign In</h2>
          <p className="text-muted-foreground text-sm">
            Enter your access key to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Enter access key"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              className="w-full"
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Access Key Reference */}
        <div className="mt-6 text-center">
          <p className="text-muted-foreground text-sm">
            Access Keys: admin123, race123, desk123, lap123, display123
          </p>
        </div>
      </div>
    </div>
  )
} 