export default function DaySelector({ trip, selectedDayNumber, onSelect }) {
  if (!trip || !trip.itinerary || trip.itinerary.length === 0) {
    return (
      <div className="text-center py-12 text-steel-500">
        <div className="text-4xl mb-3">📅</div>
        <p className="font-medium">No days found</p>
        <p className="text-sm mt-1">This trip doesn't have any days set up</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {trip.itinerary.map((day) => {
        const isTransit = day.city?.includes('→')
        const eventCount = day.events?.length || 0

        return (
          <button
            key={day.dayNumber}
            onClick={() => onSelect(day)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedDayNumber === day.dayNumber
                ? 'border-steel-500 bg-sapphire-50'
                : isTransit
                  ? 'border-sapphire-200 bg-sapphire-50 hover:border-sapphire-300'
                  : 'border-steel-200 hover:border-steel-300 hover:bg-pearl-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-midnight-900 flex items-center gap-2">
                  {isTransit && <span>🚂</span>}
                  Day {day.dayNumber}
                  {isTransit && <span className="text-xs text-steel-700">(Transit)</span>}
                </div>
                <div className="text-sm text-steel-500 mt-1">
                  {day.date}
                  {day.city && !isTransit && (
                    <span className="ml-2 text-steel-700">• {day.city}</span>
                  )}
                </div>
                <div className="text-xs text-steel-400 mt-1">
                  {eventCount} {eventCount === 1 ? 'activity' : 'activities'} planned
                </div>
              </div>
              {selectedDayNumber === day.dayNumber && (
                <div className="w-6 h-6 rounded-full bg-steel-700 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
