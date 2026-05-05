import { CATEGORY_COLORS, CATEGORY_ICONS, formatTime } from './constants'

export default function SlotEvent({
  event,
  dayNumber,
  onDragStart,
  onDragEnd,
  onClick,
  onDelete,
  isDragging,
}) {
  const colors = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Attractions
  const icon = CATEGORY_ICONS[event.category] || '📍'

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', event.id)
    onDragStart?.(e, event, dayNumber)
    setTimeout(() => {
      e.target.classList.add('opacity-50')
    }, 0)
  }

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50')
    onDragEnd?.(e)
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete?.(event.id, dayNumber)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onClick?.(event, dayNumber)}
      className={`
        ${colors.bg} ${colors.border} ${colors.text}
        border rounded-lg p-3 cursor-grab active:cursor-grabbing
        hover:shadow-md transition-all
        ${isDragging ? 'opacity-50 scale-95' : ''}
      `}
    >
      <div className="flex items-start gap-2.5">
        <span className="text-lg flex-shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm leading-snug truncate">{event.name}</div>
          {event.startTime && (
            <div className="text-xs opacity-75 mt-0.5">
              {formatTime(event.startTime)} - {formatTime(event.endTime)}
            </div>
          )}
          {event.address && (
            <div className="text-xs opacity-60 mt-1 truncate">
              {event.address}
            </div>
          )}
          {event.cost > 0 && (
            <div className="text-xs font-medium mt-1">
              ${event.cost}
            </div>
          )}
        </div>
        <button
          onClick={handleDelete}
          className="text-steel-400 hover:text-red-500 transition-colors flex-shrink-0 p-0.5"
          aria-label="Delete event"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
