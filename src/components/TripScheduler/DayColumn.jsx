import TimeSlot from './TimeSlot'
import { TIME_SLOTS, groupEventsBySlot } from './constants'

export default function DayColumn({
  day,
  dropTarget,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
  onEventDragStart,
  onEventDragEnd,
  onEventClick,
  onEventDelete,
  onAddClick,
  draggedEventId,
}) {
  const eventsBySlot = groupEventsBySlot(day.events)
  const isTransit = day.city?.includes('→')

  return (
    <div className="flex flex-col min-w-[240px]">
      {/* Day Header */}
      <div className={`
        p-4 border-b border-steel-200 text-center sticky top-0 z-10
        ${isTransit ? 'bg-sapphire-50' : 'bg-pearl-100'}
      `}>
        <div className="font-semibold text-midnight-900 flex items-center justify-center gap-1">
          {isTransit && <span>🚂</span>}
          Day {day.dayNumber}
        </div>
        <div className="text-xs text-steel-500">{day.date}</div>
        {day.city && !isTransit && (
          <div className="text-xs text-steel-700 mt-1 truncate">{day.city}</div>
        )}
        {isTransit && (
          <div className="text-xs text-steel-700 mt-1">Transit</div>
        )}
      </div>

      {/* Time Slots */}
      {TIME_SLOTS.map((slot) => (
        <div key={slot.id} className="border-b border-steel-100">
          <TimeSlot
            slotId={slot.id}
            events={eventsBySlot[slot.id] || []}
            dayNumber={day.dayNumber}
            isDropTarget={
              dropTarget?.dayNumber === day.dayNumber &&
              dropTarget?.slotId === slot.id
            }
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onEventDragStart={onEventDragStart}
            onEventDragEnd={onEventDragEnd}
            onEventClick={onEventClick}
            onEventDelete={onEventDelete}
            onAddClick={onAddClick}
            draggedEventId={draggedEventId}
          />
        </div>
      ))}
    </div>
  )
}
