import { useState, useRef } from 'react'
import DayColumn from './DayColumn'
import { TIME_SLOTS, SLOT_COLORS, getTimesForSlot } from './constants'

export default function TripScheduler({
  itinerary,
  onEventMove,
  onEventClick,
  onEventDelete,
  onAddEvent,
}) {
  const [draggedEvent, setDraggedEvent] = useState(null)
  const [dropTarget, setDropTarget] = useState(null)
  const [mobileDay, setMobileDay] = useState(1) // For mobile single-day view
  const dragCounter = useRef(0)

  const handleEventDragStart = (e, event, dayNumber) => {
    setDraggedEvent({ event, sourceDayNumber: dayNumber })
  }

  const handleEventDragEnd = () => {
    setDraggedEvent(null)
    setDropTarget(null)
    dragCounter.current = 0
  }

  const handleDragEnter = (e, dayNumber, slotId) => {
    e.preventDefault()
    dragCounter.current++
    setDropTarget({ dayNumber, slotId })
  }

  const handleDragLeave = () => {
    dragCounter.current--
    if (dragCounter.current === 0) {
      setDropTarget(null)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetDayNumber, targetSlotId) => {
    e.preventDefault()
    setDropTarget(null)
    dragCounter.current = 0

    if (!draggedEvent) return

    const { event, sourceDayNumber } = draggedEvent
    const newTimes = getTimesForSlot(targetSlotId)

    onEventMove?.({
      eventId: event.id,
      sourceDayNumber,
      targetDayNumber,
      newStartTime: newTimes.startTime,
      newEndTime: newTimes.endTime,
    })

    setDraggedEvent(null)
  }

  const handleAddClick = (dayNumber, slotId) => {
    const times = getTimesForSlot(slotId)
    onAddEvent?.(dayNumber, slotId, times)
  }

  // Mobile navigation
  const goToPrevDay = () => {
    setMobileDay((d) => Math.max(1, d - 1))
  }

  const goToNextDay = () => {
    setMobileDay((d) => Math.min(itinerary?.length || 1, d + 1))
  }

  const currentMobileDay = itinerary?.find((d) => d.dayNumber === mobileDay)

  return (
    <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
      {/* Header */}
      <div className="bg-pearl-100 border-b border-steel-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-midnight-900">Trip Scheduler</h3>
          <div className="hidden md:flex items-center gap-4 text-xs text-steel-500">
            {TIME_SLOTS.slice(0, 3).map((slot) => (
              <span key={slot.id} className="flex items-center gap-1">
                <span className={`w-3 h-3 rounded ${SLOT_COLORS[slot.id].accent}`}></span>
                {slot.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop View: Full Grid */}
      <div className="hidden md:block overflow-x-auto">
        <div className="flex min-w-fit">
          {/* Time Labels Column */}
          <div className="flex-shrink-0 w-[140px] border-r border-steel-200">
            {/* Empty header cell */}
            <div className="p-4 bg-pearl-100 border-b border-steel-200 h-[84px]"></div>

            {/* Slot labels */}
            {TIME_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className={`p-4 border-b border-steel-100 min-h-[120px] flex flex-col justify-center ${SLOT_COLORS[slot.id].bg}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{slot.icon}</span>
                  <span className="font-medium text-sm text-steel-700">{slot.label}</span>
                </div>
                <div className="text-xs text-steel-400 mt-1">
                  {slot.startTime} - {slot.endTime}
                </div>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {itinerary?.map((day) => (
            <div key={day.dayNumber} className="flex-shrink-0 border-r border-steel-100 last:border-r-0">
              <DayColumn
                day={day}
                dropTarget={dropTarget}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onEventDragStart={handleEventDragStart}
                onEventDragEnd={handleEventDragEnd}
                onEventClick={onEventClick}
                onEventDelete={onEventDelete}
                onAddClick={handleAddClick}
                draggedEventId={draggedEvent?.event?.id}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile View: Single Day with Navigation */}
      <div className="md:hidden">
        {/* Day Navigation */}
        <div className="flex items-center justify-between p-3 bg-pearl-100 border-b border-steel-200">
          <button
            onClick={goToPrevDay}
            disabled={mobileDay === 1}
            className="p-2 rounded-lg hover:bg-steel-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="text-center">
            <div className="font-semibold">Day {mobileDay}</div>
            <div className="text-xs text-steel-500">{currentMobileDay?.date}</div>
            {currentMobileDay?.city && (
              <div className="text-xs text-steel-700">{currentMobileDay.city}</div>
            )}
          </div>

          <button
            onClick={goToNextDay}
            disabled={mobileDay === (itinerary?.length || 1)}
            className="p-2 rounded-lg hover:bg-steel-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Day Indicator Pills */}
        <div className="flex justify-center gap-1 p-2 bg-pearl-100 border-b border-steel-200">
          {itinerary?.map((day) => (
            <button
              key={day.dayNumber}
              onClick={() => setMobileDay(day.dayNumber)}
              className={`w-2 h-2 rounded-full transition-colors ${
                day.dayNumber === mobileDay ? 'bg-steel-700' : 'bg-steel-300'
              }`}
              aria-label={`Go to day ${day.dayNumber}`}
            />
          ))}
        </div>

        {/* Single Day Column */}
        {currentMobileDay && (
          <div>
            {TIME_SLOTS.map((slot) => (
              <div key={slot.id} className="border-b border-steel-100">
                {/* Slot Header */}
                <div className={`px-3 py-2 flex items-center gap-2 ${SLOT_COLORS[slot.id].accent}`}>
                  <span className="text-base">{slot.icon}</span>
                  <span className="font-medium text-sm text-steel-700">{slot.label}</span>
                  <span className="text-xs text-steel-400">
                    {slot.startTime} - {slot.endTime}
                  </span>
                </div>

                {/* Slot Content */}
                <div
                  className={`p-2 min-h-[80px] ${
                    dropTarget?.dayNumber === currentMobileDay.dayNumber &&
                    dropTarget?.slotId === slot.id
                      ? 'bg-sapphire-50'
                      : SLOT_COLORS[slot.id].bg
                  }`}
                  onDragEnter={(e) => handleDragEnter(e, currentMobileDay.dayNumber, slot.id)}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, currentMobileDay.dayNumber, slot.id)}
                >
                  <div className="space-y-2">
                    {(currentMobileDay.events || [])
                      .filter((event) => {
                        const hour = parseInt(event.startTime?.split(':')[0] || '9', 10)
                        if (slot.id === 'morning') return hour < 12
                        if (slot.id === 'lunch') return hour >= 12 && hour < 14
                        if (slot.id === 'afternoon') return hour >= 14 && hour < 17
                        if (slot.id === 'dinner') return hour >= 17 && hour < 20
                        return hour >= 20
                      })
                      .map((event) => (
                        <div
                          key={event.id}
                          draggable
                          onDragStart={(e) => handleEventDragStart(e, event, currentMobileDay.dayNumber)}
                          onDragEnd={handleEventDragEnd}
                          onClick={() => onEventClick?.(event, currentMobileDay.dayNumber)}
                          className="bg-white border border-steel-200 rounded-lg p-3 shadow-sm"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium text-sm">{event.name}</div>
                              <div className="text-xs text-steel-500 mt-0.5">
                                {event.startTime} - {event.endTime}
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onEventDelete?.(event.id, currentMobileDay.dayNumber)
                              }}
                              className="text-steel-400 hover:text-red-500"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}

                    <button
                      onClick={() => handleAddClick(currentMobileDay.dayNumber, slot.id)}
                      className="w-full p-2 border-2 border-dashed border-steel-200 rounded-lg text-steel-400 hover:border-steel-300 hover:text-sapphire-500 transition-colors text-sm"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Legend */}
      <div className="bg-pearl-100 border-t border-steel-200 px-4 py-3">
        <div className="flex items-center justify-between text-xs text-steel-500">
          <div className="flex items-center gap-2">
            <span className="font-medium">Tip:</span>
            <span className="hidden sm:inline">Drag and drop events to reschedule</span>
            <span className="sm:hidden">Tap + to add activities</span>
          </div>
          <div className="text-steel-400">
            {itinerary?.length || 0} days
          </div>
        </div>
      </div>
    </div>
  )
}
