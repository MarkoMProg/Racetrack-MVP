import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import useMockStore from './store/mockStore'

// Initialize the mock store
const initializeStore = () => {
  try {
    const store = useMockStore.getState()
    
    // Initialize store state
    store.init()
    
    console.log('Mock store initialized successfully')
  } catch (error) {
    console.error('Failed to initialize mock store:', error)
  }
}

// Initialize store before rendering
initializeStore()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
