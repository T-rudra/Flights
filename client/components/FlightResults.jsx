import './FlightResults.css'

export default function FlightResults({ flights }) {
  return (
    <div className="flight-results">
      <h2>Available Flights</h2>
      {flights.length === 0 ? (
        <p>No flights found</p>
      ) : (
        <ul className="flights-list">
          {flights.map((flight, index) => (
            <li key={index} className="flight-item">
              <div className="flight-header">
                <span className="airline">{flight.airline}</span>
                <span className="price">${flight.price}</span>
              </div>
              <div className="flight-details">
                <span>{flight.departure} → {flight.arrival}</span>
                <span className="duration">{flight.duration}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
