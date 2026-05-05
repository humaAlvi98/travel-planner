import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Common city coordinates (fallback for geocoding)
const CITY_COORDS = {
  'seattle': { lat: 47.6062, lng: -122.3321, name: 'Seattle' },
  'san diego': { lat: 32.7157, lng: -117.1611, name: 'San Diego' },
  'los angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles' },
  'san francisco': { lat: 37.7749, lng: -122.4194, name: 'San Francisco' },
  'new york': { lat: 40.7128, lng: -74.0060, name: 'New York' },
  'chicago': { lat: 41.8781, lng: -87.6298, name: 'Chicago' },
  'miami': { lat: 25.7617, lng: -80.1918, name: 'Miami' },
  'las vegas': { lat: 36.1699, lng: -115.1398, name: 'Las Vegas' },
  'denver': { lat: 39.7392, lng: -104.9903, name: 'Denver' },
  'portland': { lat: 45.5152, lng: -122.6784, name: 'Portland' },
  'austin': { lat: 30.2672, lng: -97.7431, name: 'Austin' },
  'boston': { lat: 42.3601, lng: -71.0589, name: 'Boston' },
  'phoenix': { lat: 33.4484, lng: -112.0740, name: 'Phoenix' },
  'paris': { lat: 48.8566, lng: 2.3522, name: 'Paris' },
  'london': { lat: 51.5074, lng: -0.1278, name: 'London' },
  'tokyo': { lat: 35.6762, lng: 139.6503, name: 'Tokyo' },
  'rome': { lat: 41.9028, lng: 12.4964, name: 'Rome' },
  'barcelona': { lat: 41.3851, lng: 2.1734, name: 'Barcelona' },
  'amsterdam': { lat: 52.3676, lng: 4.9041, name: 'Amsterdam' },
  'prague': { lat: 50.0755, lng: 14.4378, name: 'Prague' },
  'lisbon': { lat: 38.7223, lng: -9.1393, name: 'Lisbon' },
  'berlin': { lat: 52.5200, lng: 13.4050, name: 'Berlin' },
  'vienna': { lat: 48.2082, lng: 16.3738, name: 'Vienna' },
  'sydney': { lat: -33.8688, lng: 151.2093, name: 'Sydney' },
  'toronto': { lat: 43.6532, lng: -79.3832, name: 'Toronto' },
  'vancouver': { lat: 49.2827, lng: -123.1207, name: 'Vancouver' },
  'honolulu': { lat: 21.3069, lng: -157.8583, name: 'Honolulu' },
  'cancun': { lat: 21.1619, lng: -86.8515, name: 'Cancun' },
  'mexico city': { lat: 19.4326, lng: -99.1332, name: 'Mexico City' },
}

// Get coordinates for a city name
function getCityCoords(cityString) {
  if (!cityString) return null

  const normalized = cityString.toLowerCase().trim()

  // Try exact match first
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (normalized.includes(key) || key.includes(normalized.split(',')[0].toLowerCase())) {
      return coords
    }
  }

  // Try partial match
  const cityName = normalized.split(',')[0].trim()
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (key.includes(cityName) || cityName.includes(key)) {
      return coords
    }
  }

  return null
}

// Create numbered stop marker icon
const createStopIcon = (number, isFirst, isLast) => {
  let color = '#78716c' // Stone for intermediate stops
  if (isFirst) color = '#16a34a' // Green for first
  if (isLast) color = '#dc2626' // Red for last

  return L.divIcon({
    className: 'city-marker',
    html: `
      <div style="
        background-color: ${color};
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 14px;
        border: 3px solid white;
        box-shadow: 0 3px 6px rgba(0,0,0,0.3);
      ">${number}</div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}

// Create activity marker icon
const createActivityIcon = () => {
  return L.divIcon({
    className: 'activity-marker',
    html: `
      <div style="
        background-color: #1E5FCC;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">📍</div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

// Component to fit bounds
function FitBounds({ points }) {
  const map = useMap()

  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]))
      map.fitBounds(bounds, { padding: [60, 60] })
    }
  }, [points, map])

  return null
}

export default function TripMap({ trip, events = [], selectedDay, onEventClick }) {
  // Extract all activity markers from itinerary
  const activityMarkers = useMemo(() => {
    if (!trip?.itinerary) return []

    const markers = []
    trip.itinerary.forEach((day) => {
      (day.events || []).forEach((event) => {
        if (event.lat && event.lng) {
          markers.push({
            ...event,
            dayNumber: day.dayNumber,
            date: day.date,
          })
        }
      })
    })
    return markers
  }, [trip])

  // Build ordered route stops from multiple sources
  const routeStops = useMemo(() => {
    if (!trip) return []

    const stops = []
    let currentCity = null

    // Source 1: Try itinerary days with city data
    if (trip.itinerary && trip.itinerary.length > 0) {
      for (const day of trip.itinerary) {
        const cityName = day.city
        if (!cityName) continue
        if (cityName.includes('→')) continue // Skip transit

        const coords = getCityCoords(cityName)
        if (!coords) continue

        if (currentCity && coords.lat === currentCity.lat && coords.lng === currentCity.lng) {
          currentCity.days.push(day.dayNumber)
        } else {
          currentCity = { ...coords, dayNumber: day.dayNumber, days: [day.dayNumber] }
          stops.push(currentCity)
        }
      }
    }

    // Source 2: If no stops from itinerary, try multi-city array
    if (stops.length === 0 && trip.cities && trip.cities.length > 0) {
      let dayCounter = 1
      for (const cityInfo of trip.cities) {
        const cityName = cityInfo.city || cityInfo.name || cityInfo
        const coords = getCityCoords(cityName)
        if (coords) {
          const numDays = cityInfo.days || 1
          const days = Array.from({ length: numDays }, (_, i) => dayCounter + i)
          stops.push({ ...coords, dayNumber: dayCounter, days })
          dayCounter += numDays
        }
      }
    }

    // Source 3: Try arrival/departure cities from wizard
    if (stops.length === 0 && (trip.arrivalCity || trip.departureCity)) {
      const arrivalCoords = getCityCoords(trip.arrivalCity)
      const departureCoords = getCityCoords(trip.departureCity)

      if (arrivalCoords) {
        stops.push({ ...arrivalCoords, dayNumber: 1, days: [1] })
      }
      if (departureCoords && (!arrivalCoords || departureCoords.lat !== arrivalCoords.lat)) {
        const lastDay = trip.itinerary?.length || 1
        stops.push({ ...departureCoords, dayNumber: lastDay, days: [lastDay] })
      }
    }

    // Source 4: Try parsing trip name (e.g., "Seattle to San Diego")
    if (stops.length === 0 && trip.name) {
      const nameMatch = trip.name.match(/(.+?)\s+to\s+(.+)/i)
      if (nameMatch) {
        const startCoords = getCityCoords(nameMatch[1])
        const endCoords = getCityCoords(nameMatch[2])
        if (startCoords) stops.push({ ...startCoords, dayNumber: 1, days: [1] })
        if (endCoords && (!startCoords || endCoords.lat !== startCoords.lat)) {
          const lastDay = trip.itinerary?.length || 2
          stops.push({ ...endCoords, dayNumber: lastDay, days: [lastDay] })
        }
      }
    }

    // Source 5: Fallback to main city field
    if (stops.length === 0 && trip.city) {
      const coords = getCityCoords(trip.city)
      if (coords) {
        const numDays = trip.itinerary?.length || 1
        stops.push({ ...coords, dayNumber: 1, days: Array.from({ length: numDays }, (_, i) => i + 1) })
      }
    }

    return stops
  }, [trip])

  // Check if we have valid route data
  const hasRoute = routeStops.length > 0

  if (!hasRoute) {
    return (
      <div className="bg-steel-100 rounded-xl h-[400px] flex items-center justify-center text-steel-500">
        <div className="text-center">
          <div className="text-4xl mb-2">🗺️</div>
          <p className="font-medium">Map unavailable</p>
          <p className="text-sm mt-1">Could not determine trip route</p>
        </div>
      </div>
    )
  }

  const center = [routeStops[0].lat, routeStops[0].lng]

  return (
    <div className="rounded-xl overflow-hidden border border-steel-200">
      <MapContainer
        center={center}
        zoom={5}
        style={{ height: '400px', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds points={[...routeStops, ...activityMarkers]} />

        {/* Route line connecting all stops */}
        {routeStops.length > 1 && (
          <Polyline
            positions={routeStops.map(p => [p.lat, p.lng])}
            color="#78716c"
            weight={4}
            opacity={0.6}
            dashArray="10, 10"
          />
        )}

        {/* Numbered markers for each stop */}
        {routeStops.map((stop, index) => {
          const isFirst = index === 0
          const isLast = index === routeStops.length - 1
          const stopNumber = index + 1

          // Format days display
          const daysLabel = stop.days.length === 1
            ? `Day ${stop.days[0]}`
            : `Days ${stop.days[0]}-${stop.days[stop.days.length - 1]}`

          return (
            <Marker
              key={`${stop.lat}-${stop.lng}-${index}`}
              position={[stop.lat, stop.lng]}
              icon={createStopIcon(stopNumber, isFirst, isLast)}
            >
              <Popup>
                <div className={`font-semibold ${isFirst ? 'text-green-600' : isLast ? 'text-red-600' : 'text-steel-700'}`}>
                  {isFirst && '🛬 '}{stop.name}{isLast && routeStops.length > 1 && ' 🛫'}
                </div>
                <div className="text-sm text-steel-600 mt-1">{daysLabel}</div>
                {isFirst && <div className="text-xs text-steel-400 mt-1">Starting point</div>}
                {isLast && routeStops.length > 1 && <div className="text-xs text-steel-400 mt-1">Final destination</div>}
              </Popup>
            </Marker>
          )
        })}

        {/* Activity markers */}
        {activityMarkers.map((activity, index) => (
          <Marker
            key={`activity-${activity.id || index}`}
            position={[activity.lat, activity.lng]}
            icon={createActivityIcon()}
          >
            <Popup>
              <div className="font-semibold text-midnight-900">{activity.name}</div>
              {activity.category && (
                <div className="text-xs text-steel-500 mt-1 capitalize">{activity.category}</div>
              )}
              <div className="text-xs text-steel-400 mt-1">
                Day {activity.dayNumber} • {activity.startTime}
              </div>
              {activity.address && (
                <div className="text-xs text-steel-500 mt-1">{activity.address}</div>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Route summary showing all stops */}
      <div className="bg-white border-t border-steel-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {routeStops.map((stop, index) => {
              const isFirst = index === 0
              const isLast = index === routeStops.length - 1

              return (
                <div key={index} className="flex items-center gap-2">
                  {index > 0 && <span className="text-steel-300">→</span>}
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        isFirst ? 'bg-green-500' : isLast ? 'bg-red-500' : 'bg-steel-600'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium">{stop.name}</span>
                    <span className="text-xs text-steel-400">
                      ({stop.days.length === 1 ? `D${stop.days[0]}` : `D${stop.days[0]}-${stop.days[stop.days.length - 1]}`})
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="text-sm text-steel-500 whitespace-nowrap ml-4 flex items-center gap-3">
            <span>{trip?.itinerary?.length || 0} days</span>
            {activityMarkers.length > 0 && (
              <span className="text-xs text-steel-700">
                📍 {activityMarkers.length} location{activityMarkers.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
