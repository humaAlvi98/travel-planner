import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService, activityService, canvaService } from '../services/api'
import TripMap from '../components/TripMap'
import TripScheduler from '../components/TripScheduler/TripScheduler'
import ActivityPicker from '../components/TripScheduler/ActivityPicker'
import CollaboratorsBar from '../components/CollaboratorsBar'
import BookingTracker from '../components/BookingTracker'
import InviteCollaboratorModal from '../components/InviteCollaboratorModal'
import UpgradeModal from '../components/UpgradeModal'
import { TripTasks } from '../components/TripTasks'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function TripPlanner() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const toast = useToast()
  const [selectedDay, setSelectedDay] = useState(1)
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [showAddActivity, setShowAddActivity] = useState(false)
  const [searchCity, setSearchCity] = useState('')
  const [newEvent, setNewEvent] = useState({
    name: '',
    startTime: '09:00',
    endTime: '10:00',
    address: '',
    notes: '',
    category: 'Attractions',
    cost: '',
    bookingUrl: '',
  })
  const [viewMode, setViewMode] = useState('summary') // 'summary', 'scheduler', 'calendar', 'map', 'bookings'
  const [tripDescription, setTripDescription] = useState('')
  const [tripVibe, setTripVibe] = useState('')
  const [isEditingDescription, setIsEditingDescription] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [shareCode, setShareCode] = useState(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showActivityPicker, setShowActivityPicker] = useState(false)
  const [activityPickerContext, setActivityPickerContext] = useState({ dayNumber: 1, slotId: 'morning', slotTimes: null })
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  // Check if user can invite (premium subscription or single-trip purchase)
  const canInvite = user?.isPremium || user?.premiumTrips?.includes(tripId)

  const handleInviteClick = () => {
    if (canInvite) {
      setShowInviteModal(true)
    } else {
      setShowUpgradeModal(true)
    }
  }

  const { data: trip, isLoading } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripService.getById(tripId),
    enabled: !!tripId,
  })

  const { data: collaborators } = useQuery({
    queryKey: ['collaborators', tripId],
    queryFn: () => tripService.getCollaborators(tripId),
    enabled: !!tripId,
  })

  const allCollaborators = [
    collaborators?.owner,
    ...(collaborators?.collaborators || [])
  ].filter(Boolean)

  const { data: activities } = useQuery({
    queryKey: ['activities', searchCity || trip?.city],
    queryFn: () => activityService.search(searchCity || trip?.city),
    enabled: !!(searchCity || trip?.city),
  })

  const [tripNotes, setTripNotes] = useState('')

  useEffect(() => {
    if (trip?.city && !searchCity) {
      setSearchCity(trip.city)
    }
    if (trip?.description) {
      setTripDescription(trip.description)
    }
    if (trip?.vibe) {
      setTripVibe(trip.vibe)
    }
    if (trip?.tripNotes !== undefined) {
      setTripNotes(trip.tripNotes || '')
    }
  }, [trip])

  // Mutation to update trip notes
  const updateNotesMutation = useMutation({
    mutationFn: (notes) => tripService.update(tripId, { tripNotes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
    },
  })

  const addEventMutation = useMutation({
    mutationFn: ({ dayNumber, event }) => tripService.addEvent(tripId, dayNumber, event),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      setShowAddEvent(false)
      setNewEvent({ name: '', startTime: '09:00', endTime: '10:00', address: '', notes: '', category: 'Attractions', cost: '', bookingUrl: '' })
      toast.success(`Added "${variables.event.name}" to Day ${variables.dayNumber}`)
    },
    onError: () => {
      toast.error('Failed to add event. Please try again.')
    },
  })

  const deleteEventMutation = useMutation({
    mutationFn: ({ dayNumber, eventId }) => tripService.deleteEvent(tripId, dayNumber, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      toast.success('Event removed from itinerary')
    },
    onError: () => {
      toast.error('Failed to remove event. Please try again.')
    },
  })

  const moveEventMutation = useMutation({
    mutationFn: ({ eventId, sourceDayNumber, targetDayNumber, newStartTime, newEndTime }) =>
      tripService.moveEvent(tripId, eventId, sourceDayNumber, targetDayNumber, newStartTime, newEndTime),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      if (variables.sourceDayNumber !== variables.targetDayNumber) {
        toast.success(`Moved event to Day ${variables.targetDayNumber}`)
      } else {
        toast.success('Event time updated')
      }
    },
    onError: () => {
      toast.error('Failed to move event. Please try again.')
    },
  })

  const handleAddEvent = () => {
    addEventMutation.mutate({ dayNumber: selectedDay, event: newEvent })
  }

  const handleAddActivityAsEvent = (activity) => {
    const event = {
      name: activity.name,
      activityId: activity.id,
      address: activity.address || '',
      category: activity.category || 'Attractions',
      startTime: '09:00',
      endTime: '11:00',
      notes: '',
      lat: activity.lat,
      lng: activity.lng,
      image: activity.image,
    }
    addEventMutation.mutate({ dayNumber: selectedDay, event })
    setShowAddActivity(false)
  }

  const handleEventMove = ({ eventId, sourceDayNumber, targetDayNumber, newStartTime, newEndTime }) => {
    moveEventMutation.mutate({
      eventId,
      sourceDayNumber,
      targetDayNumber,
      newStartTime,
      newEndTime,
    })
  }

  const handleCalendarEventClick = (event, dayNumber) => {
    setSelectedDay(dayNumber)
    // Could open an edit modal here
  }

  const handleCalendarAddEvent = (dayNumber, slotId) => {
    setSelectedDay(dayNumber)
    // Set default times based on slot
    const times = {
      morning: { startTime: '09:00', endTime: '11:00' },
      afternoon: { startTime: '14:00', endTime: '16:00' },
      evening: { startTime: '19:00', endTime: '21:00' },
    }
    setNewEvent(prev => ({ ...prev, ...times[slotId] }))
    setShowAddEvent(true)
  }

  // Scheduler handlers
  const handleSchedulerAddEvent = (dayNumber, slotId, slotTimes) => {
    setActivityPickerContext({ dayNumber, slotId, slotTimes })
    setShowActivityPicker(true)
  }

  const handleActivityPickerSelect = (dayNumber, event) => {
    addEventMutation.mutate({ dayNumber, event })
    setShowActivityPicker(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sapphire-500"></div>
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Trip not found</h2>
        <button onClick={() => navigate('/saved')} className="mt-4 text-sapphire-500 hover:underline">
          Back to trips
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Back Navigation */}
      <button
        onClick={() => navigate('/saved')}
        className="inline-flex items-center gap-2 text-steel-500 hover:text-steel-700 mb-4 text-sm font-medium transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to trips
      </button>

      {/* Collaborators Bar - Hero header */}
      <CollaboratorsBar
        tripId={tripId}
        tripName={trip.name}
        tripDates={`${trip.city || trip.cities?.[0]?.city || ''} • ${trip.startDate} to ${trip.endDate}`}
        isOwner={trip.userId === user?.id}
        onInviteClick={handleInviteClick}
        onShareClick={async () => {
          try {
            const result = await tripService.shareTrip(tripId)
            setShareCode(result.shareCode)
            setShowShareModal(true)
            toast.success('Share link generated!')
          } catch (e) {
            toast.error('Failed to generate share link')
          }
        }}
      />

      {/* View Mode Toggle & Export */}
      <div className="flex items-center justify-between mb-6">
        {/* View Mode Toggle - Simplified */}
        <div className="flex bg-steel-100 rounded-xl p-1 gap-1">
          {[
            { id: 'summary', label: 'Summary', icon: '✨' },
            { id: 'scheduler', label: 'Schedule', icon: '📅' },
            { id: 'map', label: 'Map', icon: '🗺️' },
            { id: 'bookings', label: 'Bookings', icon: '🎟️' },
          ].map((view) => (
            <button
              key={view.id}
              onClick={() => setViewMode(view.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                viewMode === view.id
                  ? 'bg-white shadow-sm text-midnight-900'
                  : 'text-steel-500 hover:text-steel-700 hover:bg-pearl-100'
              }`}
            >
              <span>{view.icon}</span>
              <span>{view.label}</span>
            </button>
          ))}
        </div>

        {/* Export Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="px-4 py-2 bg-white border border-steel-200 hover:bg-pearl-100 rounded-xl text-sm font-medium text-steel-700 transition-colors flex items-center gap-2 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </button>
          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-steel-200 py-1 z-10">
              <a
                href={tripService.exportIcs(tripId)}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-4 py-2 text-sm text-steel-700 hover:bg-steel-100"
                onClick={() => setShowExportMenu(false)}
              >
                Download Calendar (.ics)
              </a>
              <a
                href={tripService.exportJson(tripId)}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-4 py-2 text-sm text-steel-700 hover:bg-steel-100"
                onClick={() => setShowExportMenu(false)}
              >
                Download JSON
              </a>
              <button
                onClick={() => {
                  window.print()
                  setShowExportMenu(false)
                }}
                className="block w-full text-left px-4 py-2 text-sm text-steel-700 hover:bg-steel-100"
              >
                Print Itinerary
              </button>
              <a
                href={canvaService.getHtmlExport(tripId)}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-4 py-2 text-sm text-steel-700 hover:bg-steel-100"
                onClick={() => setShowExportMenu(false)}
              >
                Export as HTML Template
              </a>
              <button
                onClick={async () => {
                  try {
                    const result = await canvaService.exportToCanva(tripId)
                    if (result.edit_url) {
                      window.open(result.edit_url, '_blank')
                      toast.success('Opened in Canva!')
                    } else if (result.type === 'export_data') {
                      // Download as JSON for manual Canva import
                      const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `${trip.name}-canva-template.json`
                      a.click()
                      URL.revokeObjectURL(url)
                      toast.success('Template downloaded!')
                    }
                  } catch (e) {
                    toast.error('Export failed. Please try again.')
                  }
                  setShowExportMenu(false)
                }}
                className="block w-full text-left px-4 py-2 text-sm text-steel-600 hover:bg-steel-100"
              >
                Export to Canva
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary View - Trip coordination hub */}
      {viewMode === 'summary' && (
        <div className="space-y-4 mb-6">
          {/* Trip Overview - Compact */}
          <div className="bg-white rounded-xl border border-steel-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-3xl">
                  {tripVibe?.toLowerCase().includes('beach') ? '🏖️' :
                   tripVibe?.toLowerCase().includes('adventure') ? '🏔️' :
                   tripVibe?.toLowerCase().includes('food') ? '🍜' :
                   tripVibe?.toLowerCase().includes('city') ? '🌆' : '✈️'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-midnight-900">{tripVibe || 'Set trip vibe'}</span>
                    <button
                      onClick={() => setIsEditingDescription(!isEditingDescription)}
                      className="text-xs text-sapphire-500 hover:text-sapphire-600"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-sm text-steel-500">
                    {trip.startDate} to {trip.endDate} • {trip.itinerary?.length || 0} days
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-center">
                <div>
                  <div className="font-display text-xl font-semibold text-midnight-900">{trip.itinerary?.reduce((sum, day) => sum + (day.events?.length || 0), 0) || 0}</div>
                  <div className="text-xs text-steel-500">Activities</div>
                </div>
                <div>
                  <div className="font-display text-xl font-semibold text-midnight-900">{new Set(trip.itinerary?.map(d => d.city).filter(Boolean)).size || 1}</div>
                  <div className="text-xs text-steel-500">Cities</div>
                </div>
              </div>
            </div>
            {isEditingDescription && (
              <div className="mt-4 pt-4 border-t border-steel-100 space-y-3">
                <input
                  type="text"
                  value={tripVibe}
                  onChange={(e) => setTripVibe(e.target.value)}
                  placeholder="Trip vibe (e.g., Beach relaxation, Adventure, Food tour)"
                  className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm focus:ring-2 focus:ring-sapphire-400"
                />
                <textarea
                  value={tripDescription}
                  onChange={(e) => setTripDescription(e.target.value)}
                  placeholder="Trip description..."
                  rows={2}
                  className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm focus:ring-2 focus:ring-sapphire-400 resize-none"
                />
              </div>
            )}
          </div>

          {/* Schedule + Coordination Cards Layout */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Left: Schedule Sidebar */}
            <div className="lg:w-1/3 lg:max-h-[calc(100vh-200px)] lg:overflow-y-auto lg:sticky lg:top-4">
              <div className="bg-white rounded-xl border border-steel-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-midnight-900 flex items-center gap-2">
                    <span className="text-lg">📅</span> Schedule
                  </h3>
                  <button
                    onClick={() => setViewMode('scheduler')}
                    className="text-xs text-sapphire-500 hover:text-sapphire-600 font-medium"
                  >
                    Edit
                  </button>
                </div>
                <div className="space-y-4">
                  {trip.itinerary?.length > 0 ? (
                    trip.itinerary.map((day) => {
                      const dayDate = new Date(day.date)
                      const dayName = dayDate.toLocaleDateString('en-US', { weekday: 'short' })
                      const monthDay = dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      return (
                        <div key={day.dayNumber} className="group">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-sapphire-100 text-sapphire-700 flex items-center justify-center text-xs font-bold">
                              {day.dayNumber}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-midnight-900">{dayName}</div>
                              <div className="text-xs text-steel-500">{monthDay}</div>
                            </div>
                          </div>
                          <div className="ml-10 space-y-1.5">
                            {day.events?.length > 0 ? (
                              day.events.map((event, idx) => (
                                <button
                                  key={event.id || idx}
                                  onClick={() => {
                                    setViewMode('scheduler')
                                  }}
                                  className="w-full text-left p-2 rounded-lg bg-pearl-100 hover:bg-steel-100 transition-colors group/event"
                                >
                                  <div className="flex items-start gap-2">
                                    {event.startTime && (
                                      <span className="text-xs text-steel-400 font-mono w-12 flex-shrink-0">
                                        {event.startTime}
                                      </span>
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="text-sm text-midnight-800 truncate">{event.name}</div>
                                      {event.category && (
                                        <div className="text-xs text-steel-400 capitalize">{event.category}</div>
                                      )}
                                    </div>
                                  </div>
                                </button>
                              ))
                            ) : (
                              <div className="text-xs text-steel-400 italic py-2">No activities planned</div>
                            )}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center py-8 text-steel-400">
                      <div className="text-3xl mb-2">📅</div>
                      <div className="text-sm">No days scheduled yet</div>
                      <button
                        onClick={() => setViewMode('scheduler')}
                        className="mt-2 text-xs text-sapphire-500 hover:text-sapphire-600"
                      >
                        Add activities
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Coordination Cards */}
            <div className="lg:w-2/3 space-y-4">
              {/* Who's Going */}
              <div className="bg-white rounded-xl border border-steel-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-midnight-900 flex items-center gap-2">
                    <span className="text-lg">👥</span> Who's Going
                    <span className="text-xs bg-steel-100 text-steel-600 px-2 py-0.5 rounded-full">
                      {allCollaborators.length + (collaborators?.pendingInvites?.length || 0)}
                    </span>
                  </h3>
                  <button
                    onClick={handleInviteClick}
                    className="text-xs text-sapphire-500 hover:text-sapphire-600 font-medium"
                  >
                    + Invite
                  </button>
                </div>
                <div className="space-y-2">
                  {/* Confirmed Collaborators */}
                  {allCollaborators.map((collab, i) => {
                    const colors = ['bg-sapphire-500', 'bg-midnight-700', 'bg-steel-600', 'bg-sapphire-700', 'bg-midnight-500']
                    return (
                      <div key={collab.userId} className="flex items-center justify-between p-2 bg-pearl-100 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full ${colors[i % colors.length]} flex items-center justify-center text-white text-xs font-semibold`}>
                            {collab.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-midnight-900">
                              {collab.name}{collab.userId === user?.id && ' (You)'}
                            </div>
                            <div className="text-xs text-steel-500 capitalize">{collab.role}</div>
                          </div>
                        </div>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Confirmed</span>
                      </div>
                    )
                  })}

                  {/* Pending Invites */}
                  {collaborators?.pendingInvites?.map((invite, i) => (
                    <div key={invite.email} className="flex items-center justify-between p-2 bg-sapphire-50 rounded-lg border border-sapphire-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-steel-300 flex items-center justify-center text-steel-600 text-xs font-semibold">
                          {invite.name?.charAt(0) || invite.email?.charAt(0) || '?'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-steel-700">{invite.name || invite.email}</div>
                          <div className="text-xs text-steel-500">{invite.email}</div>
                        </div>
                      </div>
                      <span className="text-xs bg-sapphire-100 text-sapphire-700 px-2 py-0.5 rounded-full">Pending</span>
                    </div>
                  ))}

                  {/* Invite more */}
                  <button
                    onClick={handleInviteClick}
                    className="w-full text-center py-3 text-sapphire-500 text-sm border-2 border-dashed border-sapphire-200 rounded-lg hover:bg-sapphire-50 hover:border-sapphire-300 transition-colors"
                  >
                    + Invite someone
                  </button>
                </div>
              </div>

              {/* Two column grid for Flights + Accommodation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Flights */}
                <div className="bg-white rounded-xl border border-steel-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-midnight-900 flex items-center gap-2">
                      <span className="text-lg">✈️</span> Flights
                    </h3>
                    <button className="text-xs text-sapphire-500 hover:text-sapphire-600 font-medium">
                      + Add
                    </button>
                  </div>
                  <div className="text-center py-4 text-steel-400 text-sm border-2 border-dashed border-steel-200 rounded-lg">
                    <div className="text-xs">Add your flight info</div>
                  </div>
                </div>

                {/* Accommodation */}
                <div className="bg-white rounded-xl border border-steel-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-midnight-900 flex items-center gap-2">
                      <span className="text-lg">🏨</span> Stays
                    </h3>
                    <button className="text-xs text-sapphire-500 hover:text-sapphire-600 font-medium">
                      + Add
                    </button>
                  </div>
                  <div className="text-center py-4 text-steel-400 text-sm border-2 border-dashed border-steel-200 rounded-lg">
                    <div className="text-xs">Where are you staying?</div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="bg-white rounded-xl border border-steel-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-midnight-900 flex items-center gap-2">
                    <span className="text-lg">💬</span> Notes
                  </h3>
                  {updateNotesMutation.isPending && (
                    <span className="text-xs text-steel-400">Saving...</span>
                  )}
                </div>
                <textarea
                  value={tripNotes}
                  onChange={(e) => setTripNotes(e.target.value)}
                  onBlur={() => {
                    if (tripNotes !== (trip?.tripNotes || '')) {
                      updateNotesMutation.mutate(tripNotes)
                    }
                  }}
                  placeholder="Quick notes, ideas, links to share with the group..."
                  rows={3}
                  className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm focus:ring-2 focus:ring-sapphire-400 resize-none"
                />
              </div>

              {/* Things to Do */}
              <TripTasks tripId={tripId} isCollapsible={true} />
            </div>
          </div>
        </div>
      )}

      {/* Bookings View - Track reservations */}
      {viewMode === 'bookings' && (
        <div className="mb-6">
          <BookingTracker tripId={tripId} trip={trip} />
        </div>
      )}

      {/* Map View - Full Width showing trip route */}
      {viewMode === 'map' && (
        <div className="mb-6">
          <TripMap trip={trip} />
        </div>
      )}

      {/* Scheduler View - Clean schedule only */}
      {viewMode === 'scheduler' && (
        <div className="mb-6">
          <TripScheduler
            itinerary={trip.itinerary || []}
            onEventMove={handleEventMove}
            onEventClick={handleCalendarEventClick}
            onEventDelete={(eventId, dayNumber) => deleteEventMutation.mutate({ dayNumber, eventId })}
            onAddEvent={handleSchedulerAddEvent}
          />
        </div>
      )}

      {/* Add Custom Event Modal */}
      {showAddEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-semibold mb-4">Add Custom Event</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-1">Event Name</label>
                <input
                  type="text"
                  value={newEvent.name}
                  onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                  className="w-full px-3 py-2 border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                  placeholder="e.g., Breakfast at cafe"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-1">Address (optional)</label>
                <input
                  type="text"
                  value={newEvent.address}
                  onChange={(e) => setNewEvent({ ...newEvent, address: e.target.value })}
                  className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                  placeholder="123 Main St"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-1">Notes (optional)</label>
                <textarea
                  value={newEvent.notes}
                  onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                  rows={2}
                  placeholder="Any notes..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">Cost (optional)</label>
                  <input
                    type="number"
                    value={newEvent.cost}
                    onChange={(e) => setNewEvent({ ...newEvent, cost: e.target.value })}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">Booking URL</label>
                  <input
                    type="url"
                    value={newEvent.bookingUrl}
                    onChange={(e) => setNewEvent({ ...newEvent, bookingUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddEvent(false)}
                className="flex-1 px-4 py-2 border border-steel-300 rounded-lg hover:bg-pearl-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEvent}
                disabled={!newEvent.name || addEventMutation.isPending}
                className="flex-1 px-4 py-2 bg-sapphire-500 text-white rounded-lg hover:bg-sapphire-600 disabled:opacity-50"
              >
                {addEventMutation.isPending ? 'Adding...' : 'Add Event'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Activity Modal */}
      {showAddActivity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Add Activity to Day {selectedDay}</h3>
              <button onClick={() => setShowAddActivity(false)} className="text-steel-500 hover:text-steel-700">
                ✕
              </button>
            </div>
            <input
              type="text"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              className="w-full px-3 py-2 border border-steel-300 rounded-lg mb-4"
              placeholder="Search city..."
            />
            <div className="overflow-y-auto flex-1">
              {activities?.length === 0 ? (
                <p className="text-center text-steel-500 py-8">No activities found</p>
              ) : (
                <div className="space-y-2">
                  {activities?.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 border border-steel-200 rounded-lg hover:border-sapphire-300"
                    >
                      <div>
                        <div className="font-medium">{activity.name}</div>
                        <div className="text-sm text-steel-500">
                          {activity.category} {activity.rating && `• ${activity.rating}★`}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddActivityAsEvent(activity)}
                        className="px-3 py-1 bg-sapphire-500 text-white rounded-lg text-sm hover:bg-midnight-700"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Share Trip</h3>
              <button onClick={() => setShowShareModal(false)} className="text-steel-500 hover:text-steel-700">
                ✕
              </button>
            </div>
            <p className="text-steel-600 mb-4">
              Share this link with friends and family to let them view your trip:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/shared/${shareCode}`}
                className="flex-1 px-3 py-2 border border-steel-300 rounded-lg bg-pearl-100 text-sm"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/shared/${shareCode}`)
                  toast.success('Link copied to clipboard!')
                }}
                className="px-4 py-2 bg-sapphire-500 text-white rounded-lg hover:bg-sapphire-600 text-sm"
              >
                Copy
              </button>
            </div>
            <p className="text-xs text-steel-500 mt-3">
              Anyone with this link can view (but not edit) your trip.
            </p>
          </div>
        </div>
      )}

      {/* Activity Picker Modal (for Scheduler view) */}
      <ActivityPicker
        isOpen={showActivityPicker}
        onClose={() => setShowActivityPicker(false)}
        onSelect={handleActivityPickerSelect}
        city={trip?.city}
        dayNumber={activityPickerContext.dayNumber}
        slotId={activityPickerContext.slotId}
        slotTimes={activityPickerContext.slotTimes}
      />

      {/* Invite Collaborator Modal */}
      <InviteCollaboratorModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        tripId={tripId}
        collaborators={allCollaborators}
        isOwner={trip?.userId === user?.id}
      />

      {/* Upgrade Modal (for non-premium users trying to invite) */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        tripId={tripId}
        tripName={trip?.name}
      />
    </div>
  )
}
