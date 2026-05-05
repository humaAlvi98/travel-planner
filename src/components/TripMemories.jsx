import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'

export default function TripMemories({ trip, tripId }) {
  const [journal, setJournal] = useState(trip?.journal || '')
  const [isEditing, setIsEditing] = useState(false)
  const [status, setStatus] = useState(trip?.status || 'planning')
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: (data) => tripService.updateJournal(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      setIsEditing(false)
    },
  })

  const handleSave = () => {
    updateMutation.mutate({ journal, status })
  }

  const getStatusColor = (s) => {
    switch (s) {
      case 'planning': return 'bg-steel-100 text-sapphire-600'
      case 'ongoing': return 'bg-green-100 text-green-700'
      case 'completed': return 'bg-steel-100 text-steel-700'
      default: return 'bg-steel-100 text-steel-700'
    }
  }

  return (
    <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
      <div className="p-4 border-b border-steel-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">Trip Journal</h3>
          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`text-xs px-2 py-1 rounded-full ${getStatusColor(status)}`}
            >
              <option value="planning">Planning</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <textarea
              value={journal}
              onChange={(e) => setJournal(e.target.value)}
              className="w-full px-3 py-2 border border-steel-300 rounded-lg min-h-[150px]"
              placeholder="Write about your trip experiences, memories, highlights..."
            />
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 border border-steel-300 rounded-lg text-sm hover:bg-pearl-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="px-3 py-1.5 bg-midnight-900 text-pearl-100 rounded-lg text-sm hover:bg-midnight-700 disabled:opacity-50"
              >
                {updateMutation.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <div>
            {journal ? (
              <div className="prose prose-sm max-w-none">
                <p className="text-steel-700 whitespace-pre-wrap">{journal}</p>
              </div>
            ) : (
              <p className="text-steel-500 italic">No journal entries yet</p>
            )}
            <button
              onClick={() => setIsEditing(true)}
              className="mt-3 text-sm text-steel-700 hover:text-sapphire-600"
            >
              {journal ? 'Edit journal' : 'Start writing'}
            </button>
          </div>
        )}
      </div>

      {/* Trip Stats */}
      {status === 'completed' && (
        <div className="p-4 bg-pearl-100">
          <h4 className="text-sm font-medium text-steel-700 mb-3">Trip Stats</h4>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-steel-700">
                {trip?.itinerary?.length || 0}
              </div>
              <div className="text-xs text-steel-500">Days</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {trip?.itinerary?.reduce((acc, day) => acc + (day.events?.length || 0), 0) || 0}
              </div>
              <div className="text-xs text-steel-500">Activities</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-steel-700">
                {trip?.cities?.length || 1}
              </div>
              <div className="text-xs text-steel-500">Cities</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Star Rating Component
export function StarRating({ rating, onRate, readonly = false }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readonly && onRate?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          disabled={readonly}
          className={`text-lg ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
        >
          {(hover || rating) >= star ? (
            <span className="text-yellow-400">&#9733;</span>
          ) : (
            <span className="text-steel-300">&#9733;</span>
          )}
        </button>
      ))}
    </div>
  )
}
