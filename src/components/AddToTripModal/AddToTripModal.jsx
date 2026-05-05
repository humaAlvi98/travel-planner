import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import TripSelector from './TripSelector'
import DaySelector from './DaySelector'
import SlotSelector, { TIME_SLOTS } from './SlotSelector'

const STEPS = [
  { id: 'trip', title: 'Select Trip', description: 'Choose which trip to add this activity to' },
  { id: 'day', title: 'Select Day', description: 'Pick the day for this activity' },
  { id: 'slot', title: 'Select Time', description: 'Choose a time slot' },
]

export default function AddToTripModal({ isOpen, onClose, activity }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [selectedDay, setSelectedDay] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)

  // Fetch user's trips
  const { data: tripsData, isLoading: tripsLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripService.getAll(),
    enabled: isOpen,
  })

  const trips = tripsData?.data || tripsData || []

  // Add event mutation
  const addEventMutation = useMutation({
    mutationFn: ({ tripId, dayNumber, event }) => tripService.addEvent(tripId, dayNumber, event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['trip', selectedTrip?.id] })
      toast.success(`Added "${activity?.name}" to ${selectedTrip?.name}`)
      handleClose()
    },
    onError: () => {
      toast.error('Failed to add activity. Please try again.')
    },
  })

  const handleClose = () => {
    setStep(0)
    setSelectedTrip(null)
    setSelectedDay(null)
    setSelectedSlot(null)
    onClose?.()
  }

  const handleTripSelect = (trip) => {
    setSelectedTrip(trip)
  }

  const handleDaySelect = (day) => {
    setSelectedDay(day)
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
  }

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    }
  }

  const handleConfirm = () => {
    if (!selectedTrip || !selectedDay || !selectedSlot || !activity) return

    const event = {
      name: activity.name,
      activityId: activity.id,
      address: activity.address || '',
      category: activity.category || 'Attractions',
      image: activity.image,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      notes: '',
    }

    addEventMutation.mutate({
      tripId: selectedTrip.id,
      dayNumber: selectedDay.dayNumber,
      event,
    })
  }

  const canProceed = () => {
    if (step === 0) return !!selectedTrip
    if (step === 1) return !!selectedDay
    if (step === 2) return !!selectedSlot
    return false
  }

  if (!isOpen) return null

  const currentStep = STEPS[step]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-steel-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-xl font-semibold text-midnight-900">Add to Trip</h3>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-steel-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-steel-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Activity Preview */}
          <div className="flex items-center gap-3 p-3 bg-pearl-100 rounded-lg mt-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-steel-200">
              <img
                src={activity?.image || '/placeholder-activity.svg'}
                alt={activity?.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = '/placeholder-activity.svg' }}
              />
            </div>
            <div className="min-w-0">
              <div className="font-medium text-midnight-900 truncate">{activity?.name}</div>
              <div className="text-sm text-steel-500">{activity?.category}</div>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 mt-4">
            {STEPS.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    idx < step
                      ? 'bg-green-500 text-white'
                      : idx === step
                        ? 'bg-midnight-900 text-pearl-100'
                        : 'bg-steel-200 text-steel-500'
                  }`}
                >
                  {idx < step ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`w-8 h-0.5 ${idx < step ? 'bg-green-500' : 'bg-steel-200'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step Title */}
          <div className="mt-3">
            <div className="font-medium text-midnight-900">{currentStep.title}</div>
            <div className="text-sm text-steel-500">{currentStep.description}</div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {step === 0 && (
            <TripSelector
              trips={trips}
              selectedTripId={selectedTrip?.id}
              onSelect={handleTripSelect}
              isLoading={tripsLoading}
            />
          )}

          {step === 1 && (
            <DaySelector
              trip={selectedTrip}
              selectedDayNumber={selectedDay?.dayNumber}
              onSelect={handleDaySelect}
            />
          )}

          {step === 2 && (
            <SlotSelector
              day={selectedDay}
              selectedSlotId={selectedSlot?.id}
              onSelect={handleSlotSelect}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-steel-200 bg-pearl-100">
          <div className="flex items-center justify-between">
            <button
              onClick={step === 0 ? handleClose : handleBack}
              className="px-4 py-2 border border-steel-300 rounded-lg text-steel-700 hover:bg-steel-100 transition-colors"
            >
              {step === 0 ? 'Cancel' : 'Back'}
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="px-6 py-2 bg-midnight-900 text-pearl-100 rounded-lg hover:bg-midnight-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleConfirm}
                disabled={!canProceed() || addEventMutation.isPending}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addEventMutation.isPending ? 'Adding...' : 'Add to Trip'}
              </button>
            )}
          </div>

          {/* Summary when on final step */}
          {step === 2 && selectedTrip && selectedDay && (
            <div className="mt-3 p-3 bg-sapphire-50 rounded-lg text-sm">
              <div className="text-blue-800">
                Adding to <strong>{selectedTrip.name}</strong> on Day {selectedDay.dayNumber}
                {selectedSlot && ` during ${selectedSlot.label}`}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
