import { Link } from 'react-router-dom'

// Calculate days until trip
function getDaysUntil(dateString) {
  const tripDate = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  tripDate.setHours(0, 0, 0, 0)
  const diffTime = tripDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

// Format date range
function formatDateRange(start, end) {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const options = { month: 'short', day: 'numeric' }
  return `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`
}

// Get trip status
function getTripStatus(startDate, endDate) {
  const daysUntil = getDaysUntil(startDate)
  const daysUntilEnd = getDaysUntil(endDate)

  if (daysUntilEnd < 0) return { label: 'Completed', className: 'bg-steel-100 text-steel-500' }
  if (daysUntil <= 0 && daysUntilEnd >= 0) return { label: 'In Progress', className: 'bg-sapphire-50 text-sapphire-600' }
  if (daysUntil <= 7) return { label: 'This Week', className: 'bg-sapphire-50 text-sapphire-600' }
  if (daysUntil <= 30) return { label: 'This Month', className: 'bg-steel-100 text-steel-600' }
  return { label: 'Upcoming', className: 'bg-steel-50 text-steel-500' }
}

export default function TripDashboard({ trips = [], onCreateTrip }) {
  // Calculate stats
  const totalTrips = trips.length
  const totalEvents = trips.reduce((acc, trip) =>
    acc + (trip.itinerary?.reduce((dayAcc, day) => dayAcc + (day.events?.length || 0), 0) || 0), 0
  )
  const totalDays = trips.reduce((acc, trip) => acc + (trip.itinerary?.length || 0), 0)
  const uniqueCities = [...new Set(trips.flatMap(trip =>
    trip.cities?.map(c => c.city) || [trip.city]
  ).filter(Boolean))].length

  // Get upcoming trip (closest future trip)
  const upcomingTrips = trips
    .filter(trip => getDaysUntil(trip.startDate) >= 0)
    .sort((a, b) => getDaysUntil(a.startDate) - getDaysUntil(b.startDate))

  const nextTrip = upcomingTrips[0]
  const daysUntilNext = nextTrip ? getDaysUntil(nextTrip.startDate) : null

  if (trips.length === 0) {
    return null
  }

  return (
    <div className="mb-8 space-y-6">
      {/* Next Trip Highlight - Luxury Edition */}
      {nextTrip && (
        <div className="relative overflow-hidden rounded-2xl border border-steel-200 p-6 md:p-8 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(30, 95, 204, 0.03)' }} />
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 rounded-full blur-2xl" style={{ backgroundColor: 'rgba(30, 95, 204, 0.02)' }} />

          <div className="relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-steel-500 text-sm font-medium mb-1 tracking-wide">Next Adventure</p>
                <h2 className="font-display text-2xl md:text-3xl font-semibold mb-2 text-midnight-900" >{nextTrip.name}</h2>
                <p className="text-steel-600 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {nextTrip.cities?.length > 0
                    ? nextTrip.cities.map(c => c.city).join(' → ')
                    : nextTrip.city}
                </p>
                <p className="text-steel-500 text-sm mt-1">
                  {formatDateRange(nextTrip.startDate, nextTrip.endDate)}
                </p>
              </div>

              <div className="flex items-center gap-6">
                {daysUntilNext !== null && (
                  <div className="text-center">
                    <div className="text-4xl md:text-5xl font-display font-semibold" style={{ color: 'var(--luxury-gold)' }}>
                      {daysUntilNext === 0 ? 'Today!' : daysUntilNext}
                    </div>
                    {daysUntilNext !== 0 && (
                      <p className="text-steel-500 text-sm tracking-wide">days to go</p>
                    )}
                  </div>
                )}

                <Link
                  to={`/trip/${nextTrip.id}`}
                  className="px-6 py-3 rounded-lg bg-sapphire-500 hover:bg-sapphire-600 font-semibold transition-all shadow-sm hover:shadow-md text-white"
                >
                  View Trip
                </Link>
              </div>
            </div>

            {/* Quick stats for this trip */}
            <div className="mt-6 pt-6 border-t border-steel-200/50 grid grid-cols-3 gap-4">
              <div>
                <p className="text-steel-500 text-xs uppercase tracking-wider font-medium">Days</p>
                <p className="text-xl font-semibold mt-1" >{nextTrip.itinerary?.length || 0}</p>
              </div>
              <div>
                <p className="text-steel-500 text-xs uppercase tracking-wider font-medium">Activities</p>
                <p className="text-xl font-semibold mt-1" >
                  {nextTrip.itinerary?.reduce((acc, day) => acc + (day.events?.length || 0), 0) || 0}
                </p>
              </div>
              <div>
                <p className="text-steel-500 text-xs uppercase tracking-wider font-medium">Destinations</p>
                <p className="text-xl font-semibold mt-1" >{nextTrip.cities?.length || 1}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Luxury Edition */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-steel-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-sm text-steel-500 font-medium">Total Trips</span>
          </div>
          <p className="text-2xl font-semibold" >{totalTrips}</p>
        </div>

        <div className="bg-white rounded-xl border border-steel-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-sm text-steel-500 font-medium">Travel Days</span>
          </div>
          <p className="text-2xl font-semibold" >{totalDays}</p>
        </div>

        <div className="bg-white rounded-xl border border-steel-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
            <span className="text-sm text-steel-500 font-medium">Cities</span>
          </div>
          <p className="text-2xl font-semibold" >{uniqueCities}</p>
        </div>

        <div className="bg-white rounded-xl border border-steel-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
              <svg className="w-5 h-5" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <span className="text-sm text-steel-500 font-medium">Activities</span>
          </div>
          <p className="text-2xl font-semibold" >{totalEvents}</p>
        </div>
      </div>

      {/* Trip Timeline Preview - Luxury Edition */}
      {upcomingTrips.length > 1 && (
        <div className="bg-white rounded-xl border border-steel-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold mb-4" >Upcoming Trips</h3>
          <div className="space-y-3">
            {upcomingTrips.slice(0, 4).map((trip, index) => {
              const status = getTripStatus(trip.startDate, trip.endDate)
              const daysUntil = getDaysUntil(trip.startDate)

              return (
                <Link
                  key={trip.id}
                  to={`/trip/${trip.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-steel-50/50 transition-colors group"
                >
                  {/* Timeline indicator */}
                  <div className="relative flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${index === 0 ? 'border-2' : 'bg-steel-300'}`} style={index === 0 ? { borderColor: 'var(--luxury-gold)', backgroundColor: 'rgba(30, 95, 204, 0.2)' } : {}} />
                    {index < upcomingTrips.slice(0, 4).length - 1 && (
                      <div className="w-0.5 h-12 bg-steel-200 mt-1" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate" >{trip.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={status.style}>
                        {status.label}
                      </span>
                    </div>
                    <p className="text-sm text-steel-500 truncate">
                      {trip.cities?.length > 0
                        ? trip.cities.map(c => c.city).join(' → ')
                        : trip.city}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-medium" >
                      {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                    </p>
                    <p className="text-xs text-steel-500">{formatDateRange(trip.startDate, trip.endDate)}</p>
                  </div>

                  <svg className="w-5 h-5 text-steel-400 transition-colors" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Quick Actions - Luxury Edition */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={onCreateTrip}
          className="flex items-center gap-4 p-4 rounded-xl transition-all shadow-sm hover:shadow-md text-white"
          style={{ backgroundColor: 'var(--luxury-gold)' }}
        >
          <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div className="text-left">
            <p className="font-semibold">Plan New Trip</p>
            <p className="text-sm text-white/80">Start your next adventure</p>
          </div>
        </button>

        <Link
          to="/explore"
          className="flex items-center gap-4 p-4 bg-white border border-steel-200 rounded-xl hover:border-steel-300 hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
            <svg className="w-6 h-6" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="text-left">
            <p className="font-semibold" >Explore Places</p>
            <p className="text-sm text-steel-500">Discover new activities</p>
          </div>
        </Link>

        <Link
          to="/contribute"
          className="flex items-center gap-4 p-4 bg-white border border-steel-200 rounded-xl hover:border-steel-300 hover:shadow-md transition-all"
        >
          <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
            <svg className="w-6 h-6" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="text-left">
            <p className="font-semibold" >Share a Spot</p>
            <p className="text-sm text-steel-500">Contribute hidden gems</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
