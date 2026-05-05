import SlotEvent from './SlotEvent'
import { SLOT_COLORS } from './constants'

export default function TimeSlot({
  slotId,
  events,
  dayNumber,
  isDropTarget,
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
  const colors = SLOT_COLORS[slotId] || SLOT_COLORS.morning
  const isEmpty = events.length === 0

  return (
    <div
      className={`
        p-3 min-h-[120px] transition-colors
        ${isDropTarget ? 'bg-sapphire-50 ring-2 ring-blue-300 ring-inset' : colors.bg}
      `}
      onDragEnter={(e) => onDragEnter?.(e, dayNumber, slotId)}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop?.(e, dayNumber, slotId)}
    >
      <div className="space-y-2.5">
        {events.map((event) => (
          <SlotEvent
            key={event.id}
            event={event}
            dayNumber={dayNumber}
            onDragStart={onEventDragStart}
            onDragEnd={onEventDragEnd}
            onClick={onEventClick}
            onDelete={onEventDelete}
            isDragging={draggedEventId === event.id}
          />
        ))}

        {isEmpty && (
          <button
            onClick={() => onAddClick?.(dayNumber, slotId)}
            className={`
              w-full p-3 border-2 border-dashed rounded-lg
              text-steel-400 hover:text-sapphire-500 hover:border-steel-300
              transition-colors text-sm font-medium
              ${colors.border}
            `}
          >
            + Add
          </button>
        )}

        {!isEmpty && (
          <button
            onClick={() => onAddClick?.(dayNumber, slotId)}
            className="w-full p-1.5 text-steel-400 hover:text-sapphire-500 transition-colors text-xs"
          >
            + Add more
          </button>
        )}
      </div>
    </div>
  )
}
