import { useNavigate } from 'react-router-dom'
import SmartPlanner from '../components/SmartPlanner'

export default function SmartPlannerPage() {
  const navigate = useNavigate()

  const handleTripCreated = (trip) => {
    // Navigate to the trip planner page or saved trips
    if (trip?.id) {
      navigate(`/trip/${trip.id}`)
    } else {
      navigate('/saved')
    }
  }

  return (
    <div className="min-h-screen bg-pearl-100 py-8">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-semibold text-midnight-900">Smart Trip Planner</h1>
          <p className="text-steel-600 mt-2">
            AI-powered planning with real social insights and seasonal recommendations
          </p>
        </div>

        <SmartPlanner onTripCreated={handleTripCreated} />
      </div>
    </div>
  )
}
