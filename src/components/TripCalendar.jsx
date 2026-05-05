import { useState, useRef } from 'react'

const categoryColors = {
  Attractions: { bg: 'bg-steel-100', border: 'border-steel-300', text: 'text-blue-800' },
  Food: { bg: 'bg-sapphire-100', border: 'border-orange-300', text: 'text-sapphire-800' },
  Culture: { bg: 'bg-steel-100', border: 'border-steel-300', text: 'text-purple-800' },
  Outdoors: { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-800' },
  Nightlife: { bg: 'bg-pink-100', border: 'border-pink-300', text: 'text-pink-800' },
  Shopping: { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-800' },
  Relaxation: { bg: 'bg-teal-100', border: 'border-teal-300', text: 'text-teal-800' },
  Travel: { bg: 'bg-steel-100', border: 'border-sapphire-300', text: 'text-sapphire-800' },
}

const categoryIcons = {
  Attractions: '🏛️',
  Food: '🍽️',
  Culture: '🎭',
  Outdoors: '🌲',
  Nightlife: '🌙',
  Shopping: '🛍️',
  Relaxation: '🧘',
  Travel: '🚂',
}

const timeSlots = [
  { id: 'morning', label: 'Morning', time: '08:00-12:00', start: 8, end: 12 },
  { id: 'afternoon', label: 'Afternoon', time: '12:00-17:00', start: 12, end: 17 },
  { id: 'evening', label: 'Evening', time: '17:00-22:00', start: 17, end: 22 },
]

function getTimeSlot(startTime) {
  if (!startTime) return 'morning'
  const hour = parseInt(startTime.split(':')[0], 10)
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

function getDefaultTimeForSlot(slotId) {
  switch (slotId) {
    case 'morning': return { startTime: '09:00', endTime: '11:00' }
    case 'afternoon': return { startTime: '14:00', endTime: '16:00' }
    case 'evening': return { startTime: '19:00', endTime: '21:00' }
    default: return { startTime: '09:00', endTime: '11:00' }
  }
}

export default function TripCalendar({
  itinerary,
  onEventMove,
  onEventClick,
  onEventDelete,
  onAddEvent,
}) {
  const [draggedEvent, setDraggedEvent] = useState(null)
  const [dragOverTarget, setDragOverTarget] = useState(null)
  const dragCounter = useRef(0)

  const handleDragStart = (e, event, dayNumber) => {
    setDraggedEvent({ event, sourceDayNumber: dayNumber })
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', event.id)
    // Add a slight delay to allow the drag image to be created
    setTimeout(() => {
      e.target.classList.add('opacity-50')
    }, 0)
  }

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50')
    setDraggedEvent(null)
    setDragOverTarget(null)
    dragCounter.current = 0
  }

  const handleDragEnter = (e, dayNumber, slotId) => {
    e.preventDefault()
    dragCounter.current++
    setDragOverTarget({ dayNumber, slotId })
  }

  const handleDragLeave = (e) => {
    dragCounter.current--
    if (dragCounter.current === 0) {
      setDragOverTarget(null)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetDayNumber, targetSlotId) => {
    e.preventDefault()
    setDragOverTarget(null)
    dragCounter.current = 0

    if (!draggedEvent) return

    const { event, sourceDayNumber } = draggedEvent
    const newTimes = getDefaultTimeForSlot(targetSlotId)

    // Call the move handler
    if (onEventMove) {
      onEventMove({
        eventId: event.id,
        sourceDayNumber,
        targetDayNumber,
        newStartTime: newTimes.startTime,
        newEndTime: newTimes.endTime,
      })
    }

    setDraggedEvent(null)
  }

  // Group events by time slot for each day
  const getEventsForSlot = (day, slotId) => {
    return (day.events || []).filter(event => getTimeSlot(event.startTime) === slotId)
  }

  return (
    <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-pearl-100 border-b border-steel-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-midnight-900">Trip Calendar</h3>
          <div className="flex items-center gap-4 text-xs text-steel-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-steel-100 border border-steel-300"></span>
              Attractions
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-sapphire-100 border border-orange-300"></span>
              Food
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-green-100 border border-green-300"></span>
              Outdoors
            </span>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Day Headers */}
          <div className="grid grid-cols-[100px_repeat(auto-fill,minmax(150px,1fr))] border-b border-steel-200">
            <div className="p-3 bg-pearl-100 border-r border-steel-200"></div>
            {itinerary?.map((day) => (
              <div
                key={day.dayNumber}
                className="p-3 bg-pearl-100 border-r border-steel-200 text-center"
              >
                <div className="font-semibold text-midnight-900">Day {day.dayNumber}</div>
                <div className="text-xs text-steel-500">{day.date}</div>
                {day.city && !day.city.includes('→') && (
                  <div className="text-xs text-steel-700 mt-1">{day.city}</div>
                )}
                {day.city?.includes('→') && (
                  <div className="text-xs text-steel-700 mt-1">Transit</div>
                )}
              </div>
            ))}
          </div>

          {/* Time Slots */}
          {timeSlots.map((slot) => (
            <div
              key={slot.id}
              className="grid grid-cols-[100px_repeat(auto-fill,minmax(150px,1fr))] border-b border-steel-100 min-h-[120px]"
            >
              {/* Time Label */}
              <div className="p-3 bg-pearl-100 border-r border-steel-200 flex flex-col justify-center">
                <div className="font-medium text-sm text-steel-700">{slot.label}</div>
                <div className="text-xs text-steel-400">{slot.time}</div>
              </div>

              {/* Day Columns */}
              {itinerary?.map((day) => {
                const events = getEventsForSlot(day, slot.id)
                const isDropTarget =
                  dragOverTarget?.dayNumber === day.dayNumber &&
                  dragOverTarget?.slotId === slot.id

                return (
                  <div
                    key={`${day.dayNumber}-${slot.id}`}
                    className={`p-2 border-r border-steel-100 transition-colors ${
                      isDropTarget ? 'bg-sapphire-50' : 'bg-white'
                    }`}
                    onDragEnter={(e) => handleDragEnter(e, day.dayNumber, slot.id)}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, day.dayNumber, slot.id)}
                  >
                    <div className="space-y-2">
                      {events.map((event) => {
                        const colors = categoryColors[event.category] || categoryColors.Attractions
                        const icon = categoryIcons[event.category] || '📍'

                        return (
                          <div
                            key={event.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, event, day.dayNumber)}
                            onDragEnd={handleDragEnd}
                            onClick={() => onEventClick?.(event, day.dayNumber)}
                            className={`
                              ${colors.bg} ${colors.border} ${colors.text}
                              border rounded-lg p-2 cursor-grab active:cursor-grabbing
                              hover:shadow-md transition-shadow
                              ${draggedEvent?.event.id === event.id ? 'opacity-50' : ''}
                            `}
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-sm">{icon}</span>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm truncate">
                                  {event.name}
                                </div>
                                <div className="text-xs opacity-75">
                                  {event.startTime} - {event.endTime}
                                </div>
                                {event.source && (
                                  <div className="mt-1">
                                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                                      event.source === 'staple'
                                        ? 'bg-white/50 text-steel-700'
                                        : 'bg-white/50 text-purple-700'
                                    }`}>
                                      {event.source === 'staple' ? 'Must-see' : 'Discovery'}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onEventDelete?.(event.id, day.dayNumber)
                                }}
                                className="text-steel-400 hover:text-red-500 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        )
                      })}

                      {/* Add Event Button (shown when slot is empty or on hover) */}
                      {events.length === 0 && (
                        <button
                          onClick={() => onAddEvent?.(day.dayNumber, slot.id)}
                          className="w-full p-2 border-2 border-dashed border-steel-200 rounded-lg text-steel-400 hover:border-steel-300 hover:text-sapphire-500 transition-colors text-sm"
                        >
                          + Add
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-pearl-100 border-t border-steel-200 px-4 py-3">
        <div className="flex items-center justify-between text-xs text-steel-500">
          <div className="flex items-center gap-2">
            <span className="font-medium">Tip:</span>
            Drag and drop events to reschedule
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="px-1.5 py-0.5 bg-steel-100 rounded text-steel-700">Must-see</span>
              Staple attractions
            </span>
            <span className="flex items-center gap-1">
              <span className="px-1.5 py-0.5 bg-steel-100 rounded text-purple-700">Discovery</span>
              Vibe-matched finds
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
