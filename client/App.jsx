import { useState } from 'react'
import SearchBar from './components/SearchBar'
import FlightResults from './components/FlightResults'
import LoadingState from './components/LoadingState'
import './App.css'

function App() {
  const [flights, setFlights] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async (searchParams) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      })
      const data = await response.json()
      setFlights(data.flights || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Flight Search</h1>
        <p>Find the best flights for your trip</p>
      </header>
      <SearchBar onSearch={handleSearch} />
      {loading && <LoadingState />}
      {error && <div className="error">{error}</div>}
      {flights.length > 0 && <FlightResults flights={flights} />}
    </div>
  )
}

export default App
