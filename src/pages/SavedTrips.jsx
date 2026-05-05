import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'
import { Link, useNavigate } from 'react-router-dom'
import TripWizard from '../components/TripWizard'
import TripDashboard from '../components/TripDashboard'
import { useToast } from '../context/ToastContext'
import { SkeletonTripsList } from '../components/Skeleton'
import { EmptyTrips } from '../components/EmptyState'

const OCCASIONS = [
  { id: 'vacation', label: 'Vacation', emoji: '🏖️' },
  { id: 'adventure', label: 'Adventure Trip', emoji: '🏔️' },
  { id: 'romantic', label: 'Romantic Getaway', emoji: '💕' },
  { id: 'honeymoon', label: 'Honeymoon', emoji: '💒' },
  { id: 'anniversary', label: 'Anniversary', emoji: '🥂' },
  { id: 'bachelorette', label: 'Bachelorette/Bachelor', emoji: '🎉' },
  { id: 'girls_trip', label: 'Girls Trip', emoji: '👯‍♀️' },
  { id: 'guys_trip', label: 'Guys Trip', emoji: '🍻' },
  { id: 'family', label: 'Family Vacation', emoji: '👨‍👩‍👧‍👦' },
  { id: 'family_reunion', label: 'Family Reunion', emoji: '🏠' },
  { id: 'college_reunion', label: 'College Reunion', emoji: '🎓' },
  { id: 'friends_reunion', label: 'Friends Reunion', emoji: '🤗' },
  { id: 'solo', label: 'Solo Adventure', emoji: '🎒' },
  { id: 'business', label: 'Business + Leisure', emoji: '💼' },
  { id: 'birthday', label: 'Birthday Trip', emoji: '🎂' },
  { id: 'other', label: 'Other', emoji: '✨' },
]

export default function SavedTrips() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const [showWizard, setShowWizard] = useState(false)
  const [isPlanning, setIsPlanning] = useState(false)
  const [tripToDelete, setTripToDelete] = useState(null)

  const { data: trips, isLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: tripService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: tripService.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      setShowWizard(false)
      setIsPlanning(false)
      toast.success(`"${data.name}" created! Let's start planning.`)
      navigate(`/trip/${data.id}`)
    },
    onError: () => {
      setIsPlanning(false)
      toast.error('Failed to create trip. Please try again.')
    },
  })

  const multiCityMutation = useMutation({
    mutationFn: tripService.planMultiCity,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      setShowWizard(false)
      setIsPlanning(false)
      toast.success(`"${data.name}" created! Your multi-city adventure awaits.`)
      navigate(`/trip/${data.id}`)
    },
    onError: () => {
      setIsPlanning(false)
      toast.error('Failed to create trip. Please try again.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: tripService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success('Trip deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete trip. Please try again.')
    },
  })

  const handleWizardComplete = (tripData) => {
    setIsPlanning(true)

    if (tripData.isMultiCity) {
      multiCityMutation.mutate({
        name: tripData.name,
        startDate: tripData.startDate,
        vibe: tripData.vibe,
        cities: tripData.cities,
        // Context fields
        travelers: tripData.travelers,
        occasion: tripData.occasion,
        budgetStyle: tripData.budget,
        booked: tripData.booked,
        tripNotes: tripData.notes,
      })
    } else {
      createMutation.mutate({
        name: tripData.name,
        city: tripData.city,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        vibe: tripData.vibe,
        // Context fields
        travelers: tripData.travelers,
        occasion: tripData.occasion,
        budgetStyle: tripData.budget,
        booked: tripData.booked,
        tripNotes: tripData.notes,
      })
    }
  }

  // Calculate trip duration
  const getDuration = (start, end) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1
    return `${days} day${days > 1 ? 's' : ''}`
  }

  if (isLoading) {
    return (
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
        <SkeletonTripsList count={3} />
      </div>
    )
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {trips?.length === 0 ? (
        <EmptyTrips onCreateTrip={() => setShowWizard(true)} />
      ) : (
        <>
          {/* Trip Dashboard Overview */}
          <TripDashboard trips={trips} onCreateTrip={() => setShowWizard(true)} />

          {/* All Trips Section */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-midnight-900">All Trips</h2>
            <span className="text-sm text-steel-500">{trips.length} trip{trips.length !== 1 ? 's' : ''}</span>
          </div>
        </>
      )}

      {trips?.length > 0 && (
        <div className="space-y-4">
          {trips?.map((trip) => (
            <div
              key={trip.id}
              className="bg-white rounded-xl border border-steel-200/80 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-semibold text-xl text-midnight-900">{trip.name}</h3>
                    {trip.occasion && (
                      <span className="text-sm px-2 py-0.5 rounded-full bg-sapphire-50 text-sapphire-600">
                        {OCCASIONS.find(o => o.id === trip.occasion)?.emoji} {OCCASIONS.find(o => o.id === trip.occasion)?.label}
                      </span>
                    )}
                  </div>
                  <p className="text-steel-600 mt-1">
                    📍 {trip.cities?.length > 0
                      ? trip.cities.map(c => c.city).join(' → ')
                      : trip.city}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-steel-500 flex-wrap">
                    <span>📅 {trip.startDate} → {trip.endDate}</span>
                    <span>⏱️ {getDuration(trip.startDate, trip.endDate)}</span>
                    <span>📋 {trip.itinerary?.reduce((acc, day) => acc + (day.events?.length || 0), 0) || 0} events</span>
                    {trip.travelers && (
                      <span>👥 {trip.travelers.length > 30 ? trip.travelers.substring(0, 30) + '...' : trip.travelers}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/trip/${trip.id}`}
                    className="px-4 py-2 text-white rounded-lg bg-sapphire-500 hover:bg-sapphire-600 transition-all font-semibold"
                  >
                    Edit Itinerary
                  </Link>
                  <button
                    onClick={() => setTripToDelete(trip)}
                    disabled={deleteMutation.isPending}
                    className="px-4 py-2 text-steel-600 hover:bg-steel-100 rounded-lg transition-colors font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Preview of days */}
              {trip.itinerary?.length > 0 && (
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {trip.itinerary.slice(0, 5).map((day) => (
                    <div
                      key={day.dayNumber}
                      className="flex-shrink-0 rounded-lg px-3 py-2 text-sm border border-steel-200/80"
                      style={{ backgroundColor: 'var(--luxury-cream)' }}
                    >
                      <div className="font-medium" style={{ color: 'var(--luxury-charcoal)' }}>Day {day.dayNumber}</div>
                      <div className="text-steel-500">{day.events?.length || 0} events</div>
                    </div>
                  ))}
                  {trip.itinerary.length > 5 && (
                    <div className="flex-shrink-0 rounded-lg px-3 py-2 text-sm text-steel-500 border border-steel-200/80" style={{ backgroundColor: 'var(--luxury-cream)' }}>
                      +{trip.itinerary.length - 5} more
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Trip Wizard */}
      {showWizard && !isPlanning && (
        <TripWizard
          onComplete={handleWizardComplete}
          onCancel={() => setShowWizard(false)}
        />
      )}

      {/* Planning Loading State */}
      {isPlanning && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="rounded-xl p-8 text-center max-w-md mx-4" style={{ backgroundColor: 'var(--luxury-cream)' }}>
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-t-transparent mb-4" style={{ borderColor: 'var(--luxury-gold)', borderTopColor: 'transparent' }}></div>
            <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--luxury-charcoal)' }}>Creating your trip...</h3>
            <p className="text-steel-600 text-sm">
              Setting up your itinerary framework. You'll add activities next.
            </p>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {tripToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md mx-4 shadow-2xl">
            <h3 className="font-display text-xl font-semibold mb-3" style={{ color: 'var(--luxury-charcoal)' }}>
              Delete Trip?
            </h3>
            <p className="text-steel-600 mb-6">
              Are you sure you want to delete <span className="font-semibold">"{tripToDelete.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setTripToDelete(null)}
                className="px-5 py-2.5 text-steel-600 hover:bg-steel-100 rounded-lg transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteMutation.mutate(tripToDelete.id)
                  setTripToDelete(null)
                }}
                disabled={deleteMutation.isPending}
                className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Trip'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
