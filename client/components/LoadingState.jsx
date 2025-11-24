import './LoadingState.css'

export default function LoadingState() {
  return (
    <div className="loading-state">
      <div className="spinner"></div>
      <p>Searching for flights...</p>
    </div>
  )
}
