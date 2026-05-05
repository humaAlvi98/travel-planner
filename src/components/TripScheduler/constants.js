// Time slot definitions - maps to standard times
export const TIME_SLOTS = [
  { id: 'morning', label: 'Morning', startTime: '09:00', endTime: '12:00', icon: '🌅' },
  { id: 'lunch', label: 'Lunch', startTime: '12:00', endTime: '14:00', icon: '🍽️' },
  { id: 'afternoon', label: 'Afternoon', startTime: '14:00', endTime: '17:00', icon: '☀️' },
  { id: 'dinner', label: 'Dinner', startTime: '18:00', endTime: '20:00', icon: '🍴' },
  { id: 'evening', label: 'Evening', startTime: '20:00', endTime: '23:00', icon: '🌙' },
]

// Slot colors for visual distinction
export const SLOT_COLORS = {
  morning: { bg: 'bg-sapphire-50', border: 'border-sapphire-200', accent: 'bg-sapphire-100' },
  lunch: { bg: 'bg-sapphire-50', border: 'border-orange-200', accent: 'bg-sapphire-100' },
  afternoon: { bg: 'bg-sky-50', border: 'border-sky-200', accent: 'bg-sky-100' },
  dinner: { bg: 'bg-rose-50', border: 'border-rose-200', accent: 'bg-rose-100' },
  evening: { bg: 'bg-indigo-50', border: 'border-indigo-200', accent: 'bg-indigo-100' },
}

// Category colors (reused from TripCalendar)
export const CATEGORY_COLORS = {
  Attractions: { bg: 'bg-sapphire-100', border: 'border-sapphire-300', text: 'text-blue-800' },
  Food: { bg: 'bg-sapphire-100', border: 'border-orange-300', text: 'text-sapphire-800' },
  Culture: { bg: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-800' },
  Outdoors: { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-800' },
  Nightlife: { bg: 'bg-pink-100', border: 'border-pink-300', text: 'text-pink-800' },
  Shopping: { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-800' },
  Relaxation: { bg: 'bg-teal-100', border: 'border-teal-300', text: 'text-teal-800' },
  Travel: { bg: 'bg-sapphire-100', border: 'border-sapphire-300', text: 'text-sapphire-800' },
}

export const CATEGORY_ICONS = {
  Attractions: '🏛️',
  Food: '🍽️',
  Culture: '🎭',
  Outdoors: '🌲',
  Nightlife: '🌙',
  Shopping: '🛍️',
  Relaxation: '🧘',
  Travel: '🚂',
}

/**
 * Determine which slot an event belongs to based on its start time
 */
export function getSlotForTime(startTime) {
  if (!startTime) return 'morning'

  const hour = parseInt(startTime.split(':')[0], 10)

  if (hour < 12) return 'morning'
  if (hour < 14) return 'lunch'
  if (hour < 17) return 'afternoon'
  if (hour < 20) return 'dinner'
  return 'evening'
}

/**
 * Get the default times for a slot
 */
export function getTimesForSlot(slotId) {
  const slot = TIME_SLOTS.find(s => s.id === slotId)
  if (!slot) {
    return { startTime: '09:00', endTime: '12:00' }
  }
  return { startTime: slot.startTime, endTime: slot.endTime }
}

/**
 * Get slot definition by ID
 */
export function getSlotById(slotId) {
  return TIME_SLOTS.find(s => s.id === slotId)
}

/**
 * Group events by slot for a given day
 */
export function groupEventsBySlot(events) {
  const grouped = {}

  TIME_SLOTS.forEach(slot => {
    grouped[slot.id] = []
  });

  (events || []).forEach(event => {
    const slotId = getSlotForTime(event.startTime)
    if (grouped[slotId]) {
      grouped[slotId].push(event)
    }
  })

  return grouped
}

/**
 * Format time for display (e.g., "09:00" -> "9:00 AM")
 */
export function formatTime(time) {
  if (!time) return ''

  const [hours, minutes] = time.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12

  return `${hour12}:${minutes} ${ampm}`
}
