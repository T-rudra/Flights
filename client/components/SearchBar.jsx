import { useState } from 'react'
import './SearchBar.css'

export default function SearchBar({ onSearch }) {
  const [departure, setDeparture] = useState('')
  const [arrival, setArrival] = useState('')
  const [date, setDate] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch({ departure, arrival, date })
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="input-group">
        <input
          type="text"
          placeholder="From (e.g., NYC)"
          value={departure}
          onChange={(e) => setDeparture(e.target.value)}
          required
        />
      </div>
      <div className="input-group">
        <input
          type="text"
          placeholder="To (e.g., LAX)"
          value={arrival}
          onChange={(e) => setArrival(e.target.value)}
          required
        />
      </div>
      <div className="input-group">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      <button type="submit">Search Flights</button>
    </form>
  )
}
