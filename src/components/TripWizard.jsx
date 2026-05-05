import { useState, useRef } from 'react'
import { activityService } from '../services/api'

const TRIP_TYPES = [
  { id: 'solo', label: 'Solo', icon: '🎒' },
  { id: 'couple', label: 'Couple', icon: '💑' },
  { id: 'friends', label: 'Friends', icon: '👯' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
]

const VIBES = [
  { id: 'relaxation', label: 'Relaxation', icon: '🧘', desc: 'Unwind & recharge' },
  { id: 'adventure', label: 'Adventure', icon: '🏔️', desc: 'Thrills & exploration' },
  { id: 'culture', label: 'Culture', icon: '🏛️', desc: 'History & arts' },
  { id: 'foodie', label: 'Foodie', icon: '🍜', desc: 'Culinary experiences' },
  { id: 'nightlife', label: 'Nightlife', icon: '🌃', desc: 'Bars & clubs' },
  { id: 'romantic', label: 'Romantic', icon: '💕', desc: 'Quality time together' },
]

export default function TripWizard({ onComplete, onCancel }) {
  const [step, setStep] = useState(1)
  const [tripData, setTripData] = useState({
    name: '',
    arrivalCity: '',
    departureCity: '',
    sameCity: true,
    startDate: '',
    endDate: '',
    tripType: '',
    vibes: [],
    needsCar: null,
  })

  // Autocomplete
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeField, setActiveField] = useState(null) // 'arrival' or 'departure'
  const debounceRef = useRef(null)

  const fetchSuggestions = async (query) => {
    if (query.length < 2) {
      setSuggestions([])
      return
    }
    try {
      const results = await activityService.autocomplete(query)
      setSuggestions(results)
      setShowSuggestions(results.length > 0)
    } catch (err) {
      // autocomplete error suppressed
    }
  }

  const handleCityInput = (value, field) => {
    setTripData({ ...tripData, [field]: value })
    setActiveField(field)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchSuggestions(value), 300)
  }

  const selectCity = (suggestion) => {
    if (activeField) {
      setTripData({ ...tripData, [activeField]: suggestion.description })
    }
    setSuggestions([])
    setShowSuggestions(false)
  }

  const getTotalDays = () => {
    if (!tripData.startDate || !tripData.endDate) return 0
    const start = new Date(tripData.startDate)
    const end = new Date(tripData.endDate)
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
  }

  const toggleVibe = (vibeId) => {
    const current = tripData.vibes || []
    if (current.includes(vibeId)) {
      setTripData({ ...tripData, vibes: current.filter(v => v !== vibeId) })
    } else {
      setTripData({ ...tripData, vibes: [...current, vibeId] })
    }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        const hasArrival = tripData.arrivalCity.length > 0
        const hasDeparture = tripData.sameCity || tripData.departureCity.length > 0
        return hasArrival && hasDeparture && tripData.startDate && tripData.endDate &&
          new Date(tripData.endDate) >= new Date(tripData.startDate)
      case 2:
        return tripData.tripType && tripData.vibes.length > 0
      default:
        return false
    }
  }

  const handleSubmit = () => {
    const arrivalCityName = tripData.arrivalCity.split(',')[0].trim()
    const departureCityName = tripData.sameCity
      ? arrivalCityName
      : tripData.departureCity.split(',')[0].trim()

    const tripName = tripData.sameCity
      ? `${arrivalCityName} Trip`
      : `${arrivalCityName} to ${departureCityName}`

    onComplete({
      name: tripName,
      city: arrivalCityName,
      arrivalCity: arrivalCityName,
      departureCity: tripData.sameCity ? arrivalCityName : departureCityName,
      startDate: tripData.startDate,
      endDate: tripData.endDate,
      tripType: tripData.tripType,
      vibes: tripData.vibes,
      needsCar: tripData.needsCar,
      // Legacy fields for compatibility
      vibe: tripData.vibes[0] || 'vacation',
      budget: 'moderate',
      booked: {
        flights: false,
        hotel: false,
        transport: !tripData.needsCar,
      },
    })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-8 overflow-y-auto">
      <div className="rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col my-auto" style={{ backgroundColor: 'var(--luxury-cream)' }}>
        {/* Header */}
        <div className="px-8 py-6 flex-shrink-0 border-b border-steel-200/80" style={{ backgroundColor: 'rgba(30, 95, 204, 0.08)' }}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--luxury-charcoal)]">Plan a Trip</h2>
              <p className="text-steel-600 text-sm mt-1">Step {step} of 2</p>
            </div>
            <button onClick={onCancel} className="text-steel-500 hover:text-steel-700 p-2 hover:bg-steel-100/80 rounded-lg transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {/* Progress bar */}
          <div className="mt-4 h-1.5 bg-steel-200/60 rounded-full">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${(step / 2) * 100}%`, backgroundColor: 'var(--luxury-gold)' }}
            />
          </div>
        </div>

        <div className="p-8">
          {/* Step 1: Flights & Dates */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="font-display text-2xl font-semibold text-[var(--luxury-charcoal)]">Where & When?</h3>
                <p className="text-steel-600 mt-1">Where are you flying in and out?</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Left: Cities */}
                <div className="space-y-4">
                  {/* Arrival City */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Flying into</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🛬</span>
                      <input
                        type="text"
                        value={tripData.arrivalCity}
                        onChange={(e) => handleCityInput(e.target.value, 'arrivalCity')}
                        onFocus={() => setActiveField('arrivalCity')}
                        className="w-full pl-10 pr-4 py-3 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--luxury-gold)] focus:border-[var(--luxury-gold)] bg-white text-[var(--luxury-charcoal)] placeholder:text-steel-400 text-sm"
                        placeholder="Arrival city"
                      />
                    </div>
                    {showSuggestions && activeField === 'arrivalCity' && suggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-steel-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                        {suggestions.map((s) => (
                          <button
                            key={s.place_id}
                            onClick={() => selectCity(s)}
                            className="w-full px-4 py-2.5 text-left hover:bg-steel-50 flex items-center gap-3 border-b border-steel-100 last:border-0"
                          >
                            <span style={{ color: 'var(--luxury-gold)' }}>📍</span>
                            <div>
                              <div className="font-medium text-[var(--luxury-charcoal)] text-sm">{s.main_text}</div>
                              <div className="text-xs text-steel-500">{s.secondary_text}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Same city toggle */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tripData.sameCity}
                      onChange={(e) => setTripData({ ...tripData, sameCity: e.target.checked, departureCity: '' })}
                      className="w-4 h-4 border-steel-300 rounded focus:ring-[var(--luxury-gold)]"
                      style={{ accentColor: 'var(--luxury-gold)' }}
                    />
                    <span className="text-sm text-steel-600">Flying out from same city</span>
                  </label>

                  {/* Departure City (if different) */}
                  {!tripData.sameCity && (
                    <div className="relative">
                      <label className="block text-sm font-medium text-steel-700 mb-1.5">Flying out of</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🛫</span>
                        <input
                          type="text"
                          value={tripData.departureCity}
                          onChange={(e) => handleCityInput(e.target.value, 'departureCity')}
                          onFocus={() => setActiveField('departureCity')}
                          className="w-full pl-10 pr-4 py-3 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--luxury-gold)] focus:border-[var(--luxury-gold)] bg-white text-[var(--luxury-charcoal)] placeholder:text-steel-400 text-sm"
                          placeholder="Departure city"
                        />
                      </div>
                      {showSuggestions && activeField === 'departureCity' && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-steel-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                          {suggestions.map((s) => (
                            <button
                              key={s.place_id}
                              onClick={() => selectCity(s)}
                              className="w-full px-4 py-2.5 text-left hover:bg-steel-50 flex items-center gap-3 border-b border-steel-100 last:border-0"
                            >
                              <span style={{ color: 'var(--luxury-gold)' }}>📍</span>
                              <div>
                                <div className="font-medium text-[var(--luxury-charcoal)] text-sm">{s.main_text}</div>
                                <div className="text-xs text-steel-500">{s.secondary_text}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Dates */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Arrival date</label>
                    <input
                      type="date"
                      value={tripData.startDate}
                      onChange={(e) => setTripData({ ...tripData, startDate: e.target.value })}
                      className="w-full px-4 py-3 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--luxury-gold)] focus:border-[var(--luxury-gold)] bg-white text-[var(--luxury-charcoal)] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Departure date</label>
                    <input
                      type="date"
                      value={tripData.endDate}
                      min={tripData.startDate}
                      onChange={(e) => setTripData({ ...tripData, endDate: e.target.value })}
                      className="w-full px-4 py-3 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--luxury-gold)] focus:border-[var(--luxury-gold)] bg-white text-[var(--luxury-charcoal)] text-sm"
                    />
                  </div>

                  {getTotalDays() > 0 && (
                    <div className="text-center py-3 rounded-xl border border-steel-200/80" style={{ backgroundColor: 'rgba(30, 95, 204, 0.08)' }}>
                      <span className="font-medium" style={{ color: 'var(--luxury-gold)' }}>{getTotalDays()} days</span>
                      {tripData.arrivalCity && (
                        <span className="text-steel-600"> in {tripData.arrivalCity.split(',')[0]}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Who & Vibe */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="font-display text-2xl font-semibold text-[var(--luxury-charcoal)]">What's Your Vibe?</h3>
                <p className="text-steel-600 mt-1">Help us personalize your experience</p>
              </div>

              {/* Who's going */}
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-3">Who's going?</label>
                <div className="grid grid-cols-4 gap-3">
                  {TRIP_TYPES.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setTripData({ ...tripData, tripType: type.id })}
                      className={`p-4 rounded-xl text-center transition-all border-2 ${
                        tripData.tripType === type.id
                          ? 'shadow-sm'
                          : 'border-transparent hover:bg-steel-50'
                      }`}
                      style={tripData.tripType === type.id
                        ? { backgroundColor: 'rgba(30, 95, 204, 0.08)', borderColor: 'var(--luxury-gold)' }
                        : { backgroundColor: '#f5f5f4' }
                      }
                    >
                      <div className="text-2xl mb-1">{type.icon}</div>
                      <div className="text-sm font-medium text-steel-700">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Vibes - multi-select */}
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-3">
                  What do you want to do? <span className="text-steel-400 font-normal">(pick all that apply)</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {VIBES.map((vibe) => (
                    <button
                      key={vibe.id}
                      onClick={() => toggleVibe(vibe.id)}
                      className={`p-4 rounded-xl text-left transition-all border-2 ${
                        tripData.vibes.includes(vibe.id)
                          ? 'shadow-sm'
                          : 'border-transparent hover:bg-steel-50'
                      }`}
                      style={tripData.vibes.includes(vibe.id)
                        ? { backgroundColor: 'rgba(30, 95, 204, 0.08)', borderColor: 'var(--luxury-gold)' }
                        : { backgroundColor: '#f5f5f4' }
                      }
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{vibe.icon}</span>
                        <span className="font-medium text-[var(--luxury-charcoal)]">{vibe.label}</span>
                      </div>
                      <div className="text-xs text-steel-500">{vibe.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rental Car - optional */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-steel-200/80" style={{ backgroundColor: 'rgba(30, 95, 204, 0.04)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🚗</span>
                  <div>
                    <div className="font-medium text-[var(--luxury-charcoal)]">Need a rental car?</div>
                    <div className="text-sm text-steel-500">Explore at your own pace</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTripData({ ...tripData, needsCar: true })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      tripData.needsCar === true
                        ? 'text-white'
                        : 'bg-white border border-steel-200 text-steel-600'
                    }`}
                    style={tripData.needsCar === true ? { backgroundColor: 'var(--luxury-gold)' } : {}}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setTripData({ ...tripData, needsCar: false })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      tripData.needsCar === false
                        ? 'bg-midnight-900 text-pearl-100'
                        : 'bg-white border border-steel-200 text-steel-600'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-steel-200/80 flex justify-between items-center" style={{ backgroundColor: 'rgba(30, 95, 204, 0.04)' }}>
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onCancel()}
            className="px-5 py-2.5 text-steel-600 hover:text-midnight-900 font-medium"
          >
            {step === 1 ? 'Cancel' : '← Back'}
          </button>

          {step < 2 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="px-8 py-3 rounded-full font-semibold text-white text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
              style={{ backgroundColor: 'var(--luxury-gold)' }}
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className="px-8 py-3 rounded-full font-semibold text-white text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 flex items-center gap-2"
              style={{ backgroundColor: 'var(--luxury-gold)' }}
            >
              Create Trip
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
