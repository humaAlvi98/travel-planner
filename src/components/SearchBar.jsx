import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { activityService } from '../services/api'

export default function SearchBar({ initialCity = '', onSearch }) {
  const [city, setCity] = useState(initialCity)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const wrapperRef = useRef(null)
  const debounceRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch autocomplete suggestions with debounce
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (city.length < 2) {
      setSuggestions([])
      return
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true)
      try {
        const results = await activityService.autocomplete(city)
        setSuggestions(results)
        setShowSuggestions(results.length > 0)
      } catch (err) {
        // autocomplete error suppressed
        setSuggestions([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [city])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (city.trim()) {
      setShowSuggestions(false)
      if (onSearch) {
        onSearch(city.trim())
      } else {
        navigate(`/search?city=${encodeURIComponent(city.trim())}`)
      }
    }
  }

  const handleSelectSuggestion = (suggestion) => {
    const selectedCity = suggestion.description
    setCity(selectedCity)
    setShowSuggestions(false)
    if (onSearch) {
      onSearch(selectedCity)
    } else {
      navigate(`/search?city=${encodeURIComponent(selectedCity)}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" ref={wrapperRef}>
      <div className="relative">
        <div className="flex items-center bg-white rounded-2xl shadow-xl border border-steel-100 overflow-hidden">
          {/* Search Icon */}
          <div className="pl-5 pr-2">
            <svg className="w-5 h-5 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search destinations..."
            className="flex-1 px-3 py-4 text-midnight-900 placeholder-steel-400 focus:outline-none text-base"
          />

          <button
            type="submit"
            className="m-2 bg-midnight-900 text-pearl-100 px-6 py-2.5 rounded-xl hover:bg-midnight-700 transition-colors font-medium flex items-center gap-2"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
            ) : (
              <>
                Search
              </>
            )}
          </button>
        </div>

        {/* Autocomplete dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-steel-200 rounded-xl shadow-xl z-50 overflow-hidden">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.place_id}
                type="button"
                onClick={() => handleSelectSuggestion(suggestion)}
                className="w-full px-5 py-3 text-left hover:bg-pearl-100 flex items-center gap-3 border-b border-steel-100 last:border-b-0 transition-colors"
              >
                <svg className="w-4 h-4 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div>
                  <div className="font-medium text-midnight-900">{suggestion.main_text}</div>
                  <div className="text-sm text-steel-500">{suggestion.secondary_text}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </form>
  )
}
