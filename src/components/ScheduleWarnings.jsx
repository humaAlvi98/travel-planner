import { useMemo } from 'react'

// Calculate distance between two points using Haversine formula
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

// Estimate travel time based on distance (assuming city travel ~20km/h average)
function estimateTravelMinutes(distanceKm) {
  return Math.ceil(distanceKm * 3) // 3 min per km average
}

// Parse time string to minutes from midnight
function timeToMinutes(timeStr) {
  if (!timeStr) return 0
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

// Format minutes to HH:MM
function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

export default function ScheduleWarnings({ events = [] }) {
  const warnings = useMemo(() => {
    const result = []

    // Sort events by start time
    const sorted = [...events]
      .filter(e => e.startTime)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))

    for (let i = 0; i < sorted.length; i++) {
      const current = sorted[i]
      const currentStart = timeToMinutes(current.startTime)
      const currentEnd = timeToMinutes(current.endTime)

      // Check for overlaps with later events
      for (let j = i + 1; j < sorted.length; j++) {
        const next = sorted[j]
        const nextStart = timeToMinutes(next.startTime)

        if (nextStart < currentEnd) {
          result.push({
            type: 'overlap',
            severity: 'error',
            message: `"${current.name}" overlaps with "${next.name}"`,
            events: [current.id, next.id],
          })
        }
      }

      // Check travel time to next event
      if (i < sorted.length - 1) {
        const next = sorted[i + 1]
        const nextStart = timeToMinutes(next.startTime)
        const gapMinutes = nextStart - currentEnd

        // If both have coordinates, calculate travel time
        if (current.lat && current.lng && next.lat && next.lng) {
          const distance = getDistanceKm(current.lat, current.lng, next.lat, next.lng)
          const travelTime = estimateTravelMinutes(distance)

          if (travelTime > gapMinutes) {
            result.push({
              type: 'travel',
              severity: 'warning',
              message: `${travelTime} min travel to "${next.name}" but only ${gapMinutes} min gap`,
              events: [current.id, next.id],
              suggestion: `Consider moving "${next.name}" to ${minutesToTime(currentEnd + travelTime)}`,
            })
          }
        }

        // Warn about very tight gaps
        if (gapMinutes > 0 && gapMinutes < 15) {
          result.push({
            type: 'tight',
            severity: 'info',
            message: `Only ${gapMinutes} min between "${current.name}" and "${next.name}"`,
            events: [current.id, next.id],
          })
        }
      }
    }

    return result
  }, [events])

  if (warnings.length === 0) return null

  return (
    <div className="mb-4 space-y-2">
      {warnings.map((warning, index) => (
        <div
          key={index}
          className={`p-3 rounded-lg text-sm ${
            warning.severity === 'error'
              ? 'bg-red-50 border border-red-200 text-red-700'
              : warning.severity === 'warning'
                ? 'bg-sapphire-50 border border-sapphire-200 text-sapphire-700'
                : 'bg-sapphire-50 border border-steel-200 text-sapphire-600'
          }`}
        >
          <div className="flex items-start gap-2">
            <span>
              {warning.severity === 'error' ? '!' : warning.severity === 'warning' ? '!' : 'i'}
            </span>
            <div>
              <div>{warning.message}</div>
              {warning.suggestion && (
                <div className="text-xs mt-1 opacity-80">{warning.suggestion}</div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
