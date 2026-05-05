import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { activityService } from '../../services/api'
import { getSlotById, CATEGORY_COLORS, CATEGORY_ICONS } from './constants'

export default function ActivityPicker({
  isOpen,
  onClose,
  onSelect,
  city,
  dayNumber,
  slotId,
  slotTimes,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const slot = getSlotById(slotId)

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities', city, selectedCategory],
    queryFn: () => activityService.search(city, selectedCategory || undefined),
    enabled: isOpen && !!city,
  })

  const filteredActivities = activities?.filter((activity) =>
    activity.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelect = (activity) => {
    const event = {
      name: activity.name,
      activityId: activity.id,
      address: activity.address || '',
      category: activity.category || 'Attractions',
      image: activity.image,
      startTime: slotTimes?.startTime || slot?.startTime || '09:00',
      endTime: slotTimes?.endTime || slot?.endTime || '12:00',
      notes: '',
      lat: activity.lat,
      lng: activity.lng,
    }
    onSelect?.(dayNumber, event)
  }

  if (!isOpen) return null

  const categories = ['Attractions', 'Food', 'Culture', 'Outdoors', 'Nightlife', 'Shopping', 'Relaxation']

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-steel-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-midnight-900">Add Activity</h3>
              <p className="text-sm text-steel-500 mt-1">
                Day {dayNumber} • {slot?.label} ({slot?.startTime} - {slot?.endTime})
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-steel-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-steel-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-steel-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search activities in ${city}...`}
              className="w-full pl-10 pr-4 py-2.5 border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
            />
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === ''
                  ? 'bg-midnight-900 text-pearl-100'
                  : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                  selectedCategory === cat
                    ? 'bg-midnight-900 text-pearl-100'
                    : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                }`}
              >
                <span>{CATEGORY_ICONS[cat]}</span>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Activity List */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-steel-600"></div>
            </div>
          ) : filteredActivities?.length === 0 ? (
            <div className="text-center py-12 text-steel-500">
              <div className="text-4xl mb-3">🔍</div>
              <p>No activities found</p>
              <p className="text-sm mt-1">Try a different search or category</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredActivities?.map((activity) => {
                const colors = CATEGORY_COLORS[activity.category] || CATEGORY_COLORS.Attractions
                const icon = CATEGORY_ICONS[activity.category] || '📍'

                return (
                  <div
                    key={activity.id}
                    className="flex items-center gap-4 p-3 border border-steel-200 rounded-lg hover:border-steel-300 hover:bg-sapphire-50/30 transition-colors"
                  >
                    {/* Activity Image */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-steel-100">
                      <img
                        src={activity.image || '/placeholder-activity.svg'}
                        alt={activity.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/placeholder-activity.svg'
                        }}
                      />
                    </div>

                    {/* Activity Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-midnight-900 truncate">
                        {activity.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                          {icon} {activity.category}
                        </span>
                        {activity.rating && (
                          <span className="text-xs text-steel-500">
                            ⭐ {activity.rating}
                          </span>
                        )}
                      </div>
                      {activity.address && (
                        <div className="text-xs text-steel-500 mt-1 truncate">
                          📍 {activity.address}
                        </div>
                      )}
                    </div>

                    {/* Add Button */}
                    <button
                      onClick={() => handleSelect(activity)}
                      className="px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg text-sm font-medium hover:bg-midnight-700 transition-colors flex-shrink-0"
                    >
                      Add
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-steel-200 bg-pearl-100">
          <div className="flex items-center justify-between">
            <p className="text-sm text-steel-500">
              {filteredActivities?.length || 0} activities available
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-steel-300 rounded-lg text-steel-700 hover:bg-steel-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
