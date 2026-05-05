import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { suggestionService } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import SuggestionCard from './SuggestionCard'
import BoardSection from './BoardSection'
import AddSuggestionModal from './AddSuggestionModal'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'mine', label: 'Mine' },
  { id: 'most-loved', label: 'Most Loved' }
]

export default function SuggestionBoard({ tripId, city, onAddToItinerary }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'sections'
  const [showAddModal, setShowAddModal] = useState(false)
  const [collapsedSections, setCollapsedSections] = useState({})
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const { data: suggestions = [], isLoading } = useQuery({
    queryKey: ['suggestions', tripId],
    queryFn: () => suggestionService.getAll(tripId),
    enabled: !!tripId,
  })

  const addSuggestionMutation = useMutation({
    mutationFn: (suggestion) => suggestionService.add(tripId, suggestion),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', tripId] })
      toast.success('Suggestion added!')
    },
    onError: () => {
      toast.error('Failed to add suggestion')
    }
  })

  const heartMutation = useMutation({
    mutationFn: ({ suggestionId, hearted }) => suggestionService.heart(tripId, suggestionId, hearted),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', tripId] })
    }
  })

  const commentMutation = useMutation({
    mutationFn: ({ suggestionId, text }) => suggestionService.addComment(tripId, suggestionId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', tripId] })
      toast.success('Comment added!')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (suggestionId) => suggestionService.delete(tripId, suggestionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', tripId] })
      toast.success('Suggestion removed')
    }
  })

  const filteredSuggestions = useMemo(() => {
    let filtered = [...suggestions]

    switch (activeFilter) {
      case 'mine':
        filtered = filtered.filter(s => s.suggestedBy?.userId === user?.id)
        break
      case 'most-loved':
        filtered = filtered.sort((a, b) => (b.heartCount || 0) - (a.heartCount || 0))
        break
    }

    return filtered
  }, [suggestions, activeFilter, user?.id])

  const suggestionsBySection = useMemo(() => {
    return {
      restaurants: filteredSuggestions.filter(s => s.section === 'restaurants'),
      'must-see': filteredSuggestions.filter(s => s.section === 'must-see'),
      maybe: filteredSuggestions.filter(s => s.section === 'maybe'),
      'if-time': filteredSuggestions.filter(s => s.section === 'if-time')
    }
  }, [filteredSuggestions])

  const toggleSection = (sectionId) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }

  const handleAddSuggestion = (suggestion) => {
    addSuggestionMutation.mutate({
      ...suggestion,
      suggestedBy: { userId: user?.id, name: user?.name || 'You' }
    })
  }

  const handleHeart = (suggestionId, hearted) => {
    heartMutation.mutate({ suggestionId, hearted })
  }

  const handleComment = (suggestionId, text) => {
    commentMutation.mutate({ suggestionId, text })
  }

  const handleDelete = (suggestionId) => {
    if (confirm('Remove this suggestion?')) {
      deleteMutation.mutate(suggestionId)
    }
  }

  const handleAddToItinerary = (suggestion) => {
    onAddToItinerary?.(suggestion)
    toast.success(`"${suggestion.name}" ready to add to itinerary!`)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-steel-600"></div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-steel-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <span className="text-xl">📌</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-midnight-900">Suggestion Board</h2>
              <p className="text-xs text-steel-500">Pin ideas and vote with your group</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all font-medium flex items-center gap-2 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Idea
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mt-4">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeFilter === filter.id
                  ? 'bg-midnight-900 text-white'
                  : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {filteredSuggestions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
              <span className="text-3xl">💡</span>
            </div>
            <h3 className="text-base font-semibold text-midnight-900 mb-1">No ideas yet</h3>
            <p className="text-sm text-steel-500 mb-4 max-w-xs mx-auto">
              Pin restaurants, attractions, and activities you want to explore
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-midnight-900 text-white rounded-xl hover:bg-midnight-800 transition-colors text-sm font-medium"
            >
              Add First Idea
            </button>
          </div>
        ) : viewMode === 'grid' ? (
        /* Masonry Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSuggestions.map((suggestion) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              currentUserId={user?.id}
              onHeart={handleHeart}
              onComment={handleComment}
              onAddToItinerary={handleAddToItinerary}
              onDelete={handleDelete}
              isOwner={suggestion.suggestedBy?.userId === user?.id}
            />
          ))}
        </div>
      ) : (
        /* Sections View */
        <div className="space-y-4">
          {Object.entries(suggestionsBySection).map(([sectionId, sectionSuggestions]) => (
            <BoardSection
              key={sectionId}
              sectionId={sectionId}
              count={sectionSuggestions.length}
              isCollapsed={collapsedSections[sectionId]}
              onToggle={toggleSection}
            >
              {sectionSuggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  currentUserId={user?.id}
                  onHeart={handleHeart}
                  onComment={handleComment}
                  onAddToItinerary={handleAddToItinerary}
                  onDelete={handleDelete}
                  isOwner={suggestion.suggestedBy?.userId === user?.id}
                />
              ))}
            </BoardSection>
          ))}
        </div>
        )}
      </div>

      {/* Add Suggestion Modal */}
      <AddSuggestionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddSuggestion}
        city={city}
      />
    </div>
  )
}
