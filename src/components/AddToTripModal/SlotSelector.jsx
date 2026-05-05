const TIME_SLOTS = [
  { id: 'morning', label: 'Morning', startTime: '09:00', endTime: '12:00', icon: '🌅', description: 'Start your day fresh' },
  { id: 'lunch', label: 'Lunch', startTime: '12:00', endTime: '14:00', icon: '🍽️', description: 'Midday meal time' },
  { id: 'afternoon', label: 'Afternoon', startTime: '14:00', endTime: '17:00', icon: '☀️', description: 'Peak exploration hours' },
  { id: 'dinner', label: 'Dinner', startTime: '18:00', endTime: '20:00', icon: '🍴', description: 'Evening dining' },
  { id: 'evening', label: 'Evening', startTime: '20:00', endTime: '23:00', icon: '🌙', description: 'Night activities' },
]

const SLOT_COLORS = {
  morning: 'bg-sapphire-50 border-sapphire-200 hover:border-sapphire-400',
  lunch: 'bg-sapphire-50 border-orange-200 hover:border-orange-400',
  afternoon: 'bg-sky-50 border-sky-200 hover:border-sky-400',
  dinner: 'bg-rose-50 border-rose-200 hover:border-rose-400',
  evening: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
}

export default function SlotSelector({ day, selectedSlotId, onSelect, existingEvents }) {
  // Group existing events by slot
  const eventsBySlot = {}
  TIME_SLOTS.forEach(slot => {
    eventsBySlot[slot.id] = []
  })

  ;(existingEvents || day?.events || []).forEach(event => {
    const hour = parseInt(event.startTime?.split(':')[0] || '9', 10)
    let slotId = 'morning'
    if (hour >= 12 && hour < 14) slotId = 'lunch'
    else if (hour >= 14 && hour < 17) slotId = 'afternoon'
    else if (hour >= 17 && hour < 20) slotId = 'dinner'
    else if (hour >= 20) slotId = 'evening'
    eventsBySlot[slotId].push(event)
  })

  return (
    <div className="space-y-2">
      {TIME_SLOTS.map((slot) => {
        const slotEvents = eventsBySlot[slot.id] || []
        const isSelected = selectedSlotId === slot.id

        return (
          <button
            key={slot.id}
            onClick={() => onSelect(slot)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              isSelected
                ? 'border-steel-500 bg-sapphire-50'
                : SLOT_COLORS[slot.id]
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{slot.icon}</span>
                <div>
                  <div className="font-medium text-midnight-900">{slot.label}</div>
                  <div className="text-sm text-steel-500">
                    {slot.startTime} - {slot.endTime}
                  </div>
                  <div className="text-xs text-steel-400 mt-0.5">
                    {slot.description}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {slotEvents.length > 0 && (
                  <div className="text-xs text-steel-500 bg-steel-100 px-2 py-1 rounded">
                    {slotEvents.length} {slotEvents.length === 1 ? 'activity' : 'activities'}
                  </div>
                )}
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-steel-700 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Show existing events in this slot */}
            {slotEvents.length > 0 && (
              <div className="mt-3 pt-3 border-t border-steel-200 space-y-1">
                {slotEvents.slice(0, 2).map((event, idx) => (
                  <div key={idx} className="text-xs text-steel-500 truncate">
                    • {event.name}
                  </div>
                ))}
                {slotEvents.length > 2 && (
                  <div className="text-xs text-steel-400">
                    +{slotEvents.length - 2} more
                  </div>
                )}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}

export { TIME_SLOTS }
