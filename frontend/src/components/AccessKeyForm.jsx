import { useState } from 'react'
import useMockStore from '../store/mockStore'
import { mockAccessKeys } from '../data/mockData'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { useToast } from '../hooks/use-toast'

export default function AccessKeyForm() {
  const [key, setKey] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const authenticate = useMockStore(state => state.authenticate)
  const { toast } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const isValid = authenticate(key)
      if (isValid) {
        console.log('Authentication successful')
      } else {
        toast({
          variant: "destructive",
          title: "Authentication Failed",
          description: "Invalid access key. Please try again.",
        })
      }
    } catch (err) {
      console.error('Auth error:', err)
      toast({
        variant: "destructive",
        title: "Error",
        description: "An error occurred. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side - Dark section with testimonial */}
      <div className="hidden lg:flex lg:w-1/2 bg-black text-white p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xl font-semibold">
            <div className="w-8 h-8 rounded-full bg-blue-600"></div>
            RaceTrack
          </div>
        </div>
        
        <div>
          <blockquote className="text-2xl font-light mb-4">
            "This platform has revolutionized how we manage our racing events, making everything smoother and more efficient than ever before."
          </blockquote>
          <cite className="text-gray-400">
            — John Smith, Race Director
          </cite>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Welcome to RaceTrack</CardTitle>
            <CardDescription className="text-center">
              Enter your access key to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="access-key" className="text-sm font-medium">
                  Access Key
                </label>
                <Input
                  id="access-key"
                  name="access-key"
                  type="password"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter your access key"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            {/* Access Key Reference */}
            <div className="mt-8 text-sm text-muted-foreground">
              <p className="font-medium mb-2">Test Access Keys:</p>
              <ul className="space-y-1">
                {Object.entries(mockAccessKeys).map(([key, role]) => (
                  <li key={key}>
                    <span className="font-medium">{role}:</span> {key}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 