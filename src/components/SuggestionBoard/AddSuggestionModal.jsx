import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { activityService } from '../../services/api'

const sections = [
  { id: 'restaurants', label: 'Restaurants', icon: '🍜' },
  { id: 'must-see', label: 'Must-See', icon: '⭐' },
  { id: 'maybe', label: 'Maybe', icon: '🤔' },
  { id: 'if-time', label: 'If We Have Time', icon: '⏰' }
]

const categories = [
  { id: 'food', label: 'Food & Dining', icon: '🍜' },
  { id: 'attractions', label: 'Attractions', icon: '🏛️' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'nightlife', label: 'Nightlife', icon: '🌙' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'culture', label: 'Culture', icon: '🎭' }
]

export default function AddSuggestionModal({ isOpen, onClose, onAdd, city }) {
  const [mode, setMode] = useState('search') // 'search' or 'custom'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedActivity, setSelectedActivity] = useState(null)
  const [customSuggestion, setCustomSuggestion] = useState({
    name: '',
    image: '',
    category: 'attractions',
    note: '',
    section: 'maybe'
  })

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities', city, searchQuery],
    queryFn: () => activityService.search(searchQuery || city),
    enabled: isOpen && mode === 'search' && !!(searchQuery || city),
  })

  const handleAddFromSearch = () => {
    if (selectedActivity) {
      onAdd({
        activityId: selectedActivity.id,
        name: selectedActivity.name,
        image: selectedActivity.image || selectedActivity.photos?.[0],
        category: selectedActivity.category || 'attractions',
        note: customSuggestion.note,
        section: customSuggestion.section
      })
      resetForm()
    }
  }

  const handleAddCustom = () => {
    if (customSuggestion.name.trim()) {
      onAdd({
        name: customSuggestion.name.trim(),
        image: customSuggestion.image,
        category: customSuggestion.category,
        note: customSuggestion.note,
        section: customSuggestion.section
      })
      resetForm()
    }
  }

  const resetForm = () => {
    setSelectedActivity(null)
    setSearchQuery('')
    setCustomSuggestion({
      name: '',
      image: '',
      category: 'attractions',
      note: '',
      section: 'maybe'
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-midnight-900">Add Suggestion</h2>
          <button
            onClick={onClose}
            className="p-2 text-steel-500 hover:text-steel-700 hover:bg-steel-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="px-6 pt-4">
          <div className="flex bg-steel-100 rounded-xl p-1">
            <button
              onClick={() => setMode('search')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                mode === 'search'
                  ? 'bg-white text-midnight-900 shadow-sm'
                  : 'text-steel-600 hover:text-midnight-900'
              }`}
            >
              Search Activities
            </button>
            <button
              onClick={() => setMode('custom')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                mode === 'custom'
                  ? 'bg-white text-midnight-900 shadow-sm'
                  : 'text-steel-600 hover:text-midnight-900'
              }`}
            >
              Custom Suggestion
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {mode === 'search' ? (
            <>
              {/* Search Input */}
              <div className="mb-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search activities in ${city}...`}
                  className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                />
              </div>

              {/* Activity Results */}
              <div className="space-y-2 mb-6 max-h-64 overflow-y-auto">
                {isLoading ? (
                  <div className="text-center py-8 text-steel-500">Searching...</div>
                ) : activities?.length === 0 ? (
                  <div className="text-center py-8 text-steel-500">No activities found</div>
                ) : (
                  activities?.map((activity) => (
                    <button
                      key={activity.id}
                      onClick={() => setSelectedActivity(activity)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                        selectedActivity?.id === activity.id
                          ? 'border-steel-500 bg-sapphire-50'
                          : 'border-steel-200 hover:border-steel-300'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-lg bg-steel-100 overflow-hidden flex-shrink-0">
                        <img
                          src={activity.image || activity.photos?.[0] || '/placeholder-activity.svg'}
                          alt={activity.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/placeholder-activity.svg'
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-midnight-900 truncate">{activity.name}</div>
                        <div className="text-sm text-steel-500">
                          {activity.category} {activity.rating && `• ${activity.rating}★`}
                        </div>
                      </div>
                      {selectedActivity?.id === activity.id && (
                        <svg className="w-6 h-6 text-steel-700 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))
                )}
              </div>

              {/* Note & Section for selected activity */}
              {selectedActivity && (
                <div className="space-y-4 pt-4 border-t border-steel-200">
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-2">
                      Add a note (optional)
                    </label>
                    <textarea
                      value={customSuggestion.note}
                      onChange={(e) => setCustomSuggestion({ ...customSuggestion, note: e.target.value })}
                      placeholder="Why do you recommend this?"
                      className="w-full px-4 py-2 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-2">
                      Add to section
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {sections.map((section) => (
                        <button
                          key={section.id}
                          onClick={() => setCustomSuggestion({ ...customSuggestion, section: section.id })}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                            customSuggestion.section === section.id
                              ? 'bg-steel-100 text-sapphire-600 border-2 border-steel-500'
                              : 'bg-steel-100 text-steel-700 border-2 border-transparent hover:border-steel-300'
                          }`}
                        >
                          <span>{section.icon}</span>
                          {section.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Custom Suggestion Form */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={customSuggestion.name}
                  onChange={(e) => setCustomSuggestion({ ...customSuggestion, name: e.target.value })}
                  placeholder="e.g., Local ramen shop"
                  className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  value={customSuggestion.image}
                  onChange={(e) => setCustomSuggestion({ ...customSuggestion, image: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCustomSuggestion({ ...customSuggestion, category: cat.id })}
                      className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        customSuggestion.category === cat.id
                          ? 'bg-steel-100 text-sapphire-600 border-2 border-steel-500'
                          : 'bg-steel-100 text-steel-700 border-2 border-transparent hover:border-steel-300'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">
                  Note (optional)
                </label>
                <textarea
                  value={customSuggestion.note}
                  onChange={(e) => setCustomSuggestion({ ...customSuggestion, note: e.target.value })}
                  placeholder="Why do you recommend this?"
                  className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">
                  Add to section
                </label>
                <div className="flex flex-wrap gap-2">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setCustomSuggestion({ ...customSuggestion, section: section.id })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                        customSuggestion.section === section.id
                          ? 'bg-steel-100 text-sapphire-600 border-2 border-steel-500'
                          : 'bg-steel-100 text-steel-700 border-2 border-transparent hover:border-steel-300'
                      }`}
                    >
                      <span>{section.icon}</span>
                      {section.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-steel-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-steel-300 rounded-xl text-steel-700 font-medium hover:bg-pearl-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={mode === 'search' ? handleAddFromSearch : handleAddCustom}
            disabled={mode === 'search' ? !selectedActivity : !customSuggestion.name.trim()}
            className="flex-1 px-4 py-2.5 bg-midnight-900 text-pearl-100 rounded-xl font-medium hover:bg-midnight-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add Suggestion
          </button>
        </div>
      </div>
    </div>
  )
}
