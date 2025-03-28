import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import App from './App'

// Mock socket.io-client
const mockOn = vi.fn()
const mockEmit = vi.fn()
const mockOff = vi.fn()

vi.mock('socket.io-client', () => ({
  default: vi.fn(() => ({
    on: mockOn,
    emit: mockEmit,
    off: mockOff
  }))
}))

describe('App Component', () => {
  beforeEach(() => {
    render(<App />)
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('renders the chat header', () => {
    expect(screen.getByText('Socket.IO Chat')).toBeInTheDocument()
  })

  it('renders input field and send button', () => {
    expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument()
    expect(screen.getByText('Send')).toBeInTheDocument()
  })

  it('allows entering a message', () => {
    const input = screen.getByPlaceholderText('Type a message...')
    fireEvent.change(input, { target: { value: 'Hello, World!' } })
    expect(input.value).toBe('Hello, World!')
  })

  it('emits message when send button is clicked', () => {
    const input = screen.getByPlaceholderText('Type a message...')
    const sendButton = screen.getByText('Send')
    
    // Type a message
    fireEvent.change(input, { target: { value: 'Test message' } })
    
    // Click send button
    fireEvent.click(sendButton)
    
    // Verify socket.emit was called with the message
    expect(mockEmit).toHaveBeenCalledWith('message', 'Test message')
    
    // Verify input is cleared after sending
    expect(input.value).toBe('')
  })

  it('does not emit empty messages', () => {
    const sendButton = screen.getByText('Send')
    
    // Click send button without entering a message
    fireEvent.click(sendButton)
    
    // Verify socket.emit was not called
    expect(mockEmit).not.toHaveBeenCalled()
  })

  it('displays received messages', () => {
    // Get the socket message handler that was registered
    const messageHandler = mockOn.mock.calls.find(
      call => call[0] === 'message'
    )[1]

    // Simulate receiving messages
    messageHandler('First message')
    messageHandler('Second message')

    // Verify messages are displayed
    expect(screen.getByText('First message')).toBeInTheDocument()
    expect(screen.getByText('Second message')).toBeInTheDocument()
  })

  it('sets up and cleans up socket listeners correctly', () => {
    // Verify socket listeners are set up
    expect(mockOn).toHaveBeenCalledWith('message', expect.any(Function))

    // Unmount component
    cleanup()

    // Verify socket listeners are cleaned up
    expect(mockOff).toHaveBeenCalledWith('message')
  })
}) 