import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { tripService } from '../services/api'

export default function DayPlanner({ trip, dayNumber, onComplete }) {
  const [step, setStep] = useState('idle') // 'idle', 'suggestions', 'generating', 'complete'
  const [suggestions, setSuggestions] = useState([])
  const [selectedSuggestions, setSelectedSuggestions] = useState([])
  const [error, setError] = useState('')

  const day = trip?.itinerary?.find(d => d.dayNumber === dayNumber)
  const hasEvents = day?.events && day.events.length > 0

  const suggestionsMutation = useMutation({
    mutationFn: () => tripService.getDaySuggestions(trip.id, dayNumber),
    onSuccess: (data) => {
      setSuggestions(data.suggestions)
      setStep('suggestions')
      setError('')
    },
    onError: (err) => {
      setError(err.response?.data?.detail || 'Failed to get suggestions')
      setStep('idle')
    }
  })

  const generateMutation = useMutation({
    mutationFn: (selected) => tripService.generateActivities(trip.id, dayNumber, selected),
    onSuccess: () => {
      setStep('complete')
      setError('')
      onComplete()
    },
    onError: (err) => {
      setError(err.response?.data?.detail || 'Failed to generate activities')
      setStep('suggestions')
    }
  })

  const toggleSuggestion = (suggestionId) => {
    const suggestion = suggestions.find(s => s.id === suggestionId)
    if (selectedSuggestions.find(s => s.id === suggestionId)) {
      setSelectedSuggestions(selectedSuggestions.filter(s => s.id !== suggestionId))
    } else {
      setSelectedSuggestions([...selectedSuggestions, suggestion])
    }
  }

  const handleGenerate = () => {
    if (selectedSuggestions.length === 0) {
      setError('Please select at least one suggestion')
      return
    }
    setStep('generating')
    generateMutation.mutate(selectedSuggestions)
  }

  if (hasEvents) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center gap-2 text-steel-600 text-sm">
          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Day {dayNumber} has {day.events.length} activities
        </div>
      </div>
    )
  }

  if (step === 'idle') {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
            <svg className="w-8 h-8" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--luxury-charcoal)' }}>
            Get AI Suggestions for Day {dayNumber}
          </h3>
          <p className="text-steel-600 text-sm mb-6">
            Claude will suggest themed activities based on your trip vibes. Pick what you like and we'll build your itinerary.
          </p>
          <button
            onClick={() => suggestionsMutation.mutate()}
            disabled={suggestionsMutation.isPending}
            className="px-6 py-3 rounded-full font-semibold text-white text-sm transition-all disabled:opacity-50 hover:opacity-90"
            style={{ backgroundColor: 'var(--luxury-gold)' }}
          >
            {suggestionsMutation.isPending ? 'Getting Suggestions...' : 'Get AI Suggestions'}
          </button>
        </div>
      </div>
    )
  }

  if (step === 'suggestions') {
    return (
      <div className="py-6">
        <div className="text-center mb-6">
          <h3 className="font-display text-lg font-semibold mb-2" style={{ color: 'var(--luxury-charcoal)' }}>
            Pick What You Like
          </h3>
          <p className="text-steel-600 text-sm">
            Select the activities that interest you ({selectedSuggestions.length} selected)
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="grid gap-3 mb-6">
          {suggestions.map((suggestion) => {
            const isSelected = selectedSuggestions.find(s => s.id === suggestion.id)
            return (
              <button
                key={suggestion.id}
                onClick={() => toggleSuggestion(suggestion.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'shadow-sm'
                    : 'border-steel-200 hover:border-steel-300'
                }`}
                style={isSelected
                  ? { backgroundColor: 'rgba(30, 95, 204, 0.08)', borderColor: 'var(--luxury-gold)' }
                  : {}
                }
              >
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${
                    isSelected ? 'border-transparent' : 'border-steel-300'
                  }`}
                  style={isSelected ? { backgroundColor: 'var(--luxury-gold)' } : {}}
                  >
                    {isSelected && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="font-semibold text-[var(--luxury-charcoal)]">
                        {suggestion.theme}
                      </span>
                      <span className="text-xs text-steel-500 ml-2">
                        {suggestion.category}
                      </span>
                    </div>
                    <p className="text-sm text-steel-600 mb-2">
                      {suggestion.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-steel-500">
                      <span>⏱️ {suggestion.estimatedDuration}</span>
                      <span>✨ {suggestion.vibe}</span>
                    </div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setStep('idle')
              setSuggestions([])
              setSelectedSuggestions([])
            }}
            className="flex-1 px-6 py-3 rounded-full font-semibold text-steel-600 bg-steel-100 hover:bg-steel-200 text-sm transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={selectedSuggestions.length === 0}
            className="flex-1 px-6 py-3 rounded-full font-semibold text-white text-sm transition-all disabled:opacity-50 hover:opacity-90"
            style={{ backgroundColor: 'var(--luxury-gold)' }}
          >
            Generate {selectedSuggestions.length} Activities
          </button>
        </div>
      </div>
    )
  }

  if (step === 'generating') {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-t-transparent mb-4" style={{ borderColor: 'var(--luxury-gold)', borderTopColor: 'transparent' }}></div>
        <h3 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--luxury-charcoal)' }}>
          Creating Your Itinerary...
        </h3>
        <p className="text-steel-600 text-sm">
          Claude is generating {selectedSuggestions.length} detailed activities for Day {dayNumber}
        </p>
      </div>
    )
  }

  if (step === 'complete') {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center bg-green-100">
          <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="font-display text-xl font-semibold mb-2 text-green-900">
          Day {dayNumber} Complete!
        </h3>
        <p className="text-steel-600 text-sm">
          Your activities have been added to the itinerary
        </p>
      </div>
    )
  }

  return null
}
