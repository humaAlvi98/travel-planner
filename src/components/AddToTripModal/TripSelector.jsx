export default function TripSelector({ trips, selectedTripId, onSelect, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-steel-600"></div>
      </div>
    )
  }

  if (!trips || trips.length === 0) {
    return (
      <div className="text-center py-12 text-steel-500">
        <div className="text-4xl mb-3">📋</div>
        <p className="font-medium">No trips found</p>
        <p className="text-sm mt-1">Create a trip first to add activities</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {trips.map((trip) => (
        <button
          key={trip.id}
          onClick={() => onSelect(trip)}
          className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
            selectedTripId === trip.id
              ? 'border-steel-500 bg-sapphire-50'
              : 'border-steel-200 hover:border-steel-300 hover:bg-pearl-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-midnight-900">{trip.name}</div>
              <div className="text-sm text-steel-500 mt-1">
                {trip.city} • {trip.startDate} to {trip.endDate}
              </div>
              <div className="text-xs text-steel-400 mt-1">
                {trip.itinerary?.length || 0} days
              </div>
            </div>
            {selectedTripId === trip.id && (
              <div className="w-6 h-6 rounded-full bg-steel-700 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>
        </button>
      ))}
    </div>
  )
}
