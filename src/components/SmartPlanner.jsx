import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { plannerService, diagnosticService, citiesService } from '../services/api'

export default function SmartPlanner({ onTripCreated }) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [interests, setInterests] = useState(['sightseeing', 'food'])
  const [step, setStep] = useState(1) // 1: search, 2: insights, 3: plan
  const [selectedDestination, setSelectedDestination] = useState(null)

  // Available interest options
  const interestOptions = [
    { id: 'sightseeing', label: 'Sightseeing', icon: '🏛️' },
    { id: 'food', label: 'Food & Dining', icon: '🍽️' },
    { id: 'nature', label: 'Nature & Outdoors', icon: '🌲' },
    { id: 'culture', label: 'Arts & Culture', icon: '🎭' },
    { id: 'nightlife', label: 'Nightlife', icon: '🌙' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️' },
    { id: 'adventure', label: 'Adventure', icon: '🧗' },
    { id: 'relaxation', label: 'Relaxation', icon: '🧘' },
  ]

  // Fetch regions for browsing
  const { data: regions } = useQuery({
    queryKey: ['regions'],
    queryFn: citiesService.getRegions,
  })

  // Fetch seasonal context when destination is selected
  const { data: seasonal, isLoading: seasonalLoading } = useQuery({
    queryKey: ['seasonal', selectedDestination, startDate],
    queryFn: () => plannerService.getSeasonal(selectedDestination, startDate || null),
    enabled: !!selectedDestination && step >= 2,
  })

  // Fetch social insights
  const { data: social, isLoading: socialLoading } = useQuery({
    queryKey: ['social', selectedDestination],
    queryFn: () => diagnosticService.getSocial(selectedDestination, true),
    enabled: !!selectedDestination && step >= 2,
  })

  // Create trip mutation
  const createTripMutation = useMutation({
    mutationFn: (tripData) => plannerService.createTrip(tripData),
    onSuccess: (data) => {
      if (onTripCreated) onTripCreated(data)
      setStep(3)
    },
  })

  // Quick plan query
  const { data: quickPlan, isLoading: planLoading, refetch: generatePlan } = useQuery({
    queryKey: ['quickPlan', selectedDestination, startDate, endDate, interests],
    queryFn: () => {
      const days = startDate && endDate
        ? Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
        : 3
      return plannerService.quickPlan(selectedDestination, days, startDate, interests.join(','))
    },
    enabled: false, // Only run when explicitly called
  })

  const handleDestinationSelect = (dest) => {
    setSelectedDestination(dest)
    setDestination(dest)
    setStep(2)
  }

  const handleGeneratePlan = () => {
    generatePlan()
    setStep(3)
  }

  const toggleInterest = (id) => {
    setInterests(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    )
  }

  return (
    <div className="max-w-screen-2xl mx-auto p-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
              step >= s ? 'bg-midnight-900 text-pearl-100' : 'bg-steel-200 text-steel-500'
            }`}>
              {s}
            </div>
            {s < 3 && (
              <div className={`w-20 h-1 ${step > s ? 'bg-steel-700' : 'bg-steel-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Search Destination */}
      {step === 1 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-center">Where do you want to go?</h2>

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Search destinations..."
              className="w-full px-4 py-3 border border-steel-300 rounded-lg text-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
            />
            {destination && (
              <button
                onClick={() => handleDestinationSelect(destination)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg hover:bg-midnight-700"
              >
                Search
              </button>
            )}
          </div>

          {/* Browse by Region */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Or browse by region</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {regions?.slice(0, 6).map((region) => (
                <div
                  key={region.region}
                  className="bg-white rounded-lg border border-steel-200 p-4 hover:shadow-md cursor-pointer transition-shadow"
                >
                  <h4 className="font-semibold text-midnight-900">{region.region}</h4>
                  <p className="text-sm text-steel-500">{region.city_count} destinations</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {region.cities?.slice(0, 3).map((city) => (
                      <button
                        key={city.id}
                        onClick={() => handleDestinationSelect(city.city)}
                        className="text-xs px-2 py-1 bg-steel-100 rounded hover:bg-steel-100 hover:text-sapphire-600"
                      >
                        {city.city}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Picks */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Popular destinations</h3>
            <div className="flex flex-wrap gap-2">
              {['Joshua Tree', 'Paris', 'Tokyo', 'Barcelona', 'Bali', 'New York', 'Grand Canyon', 'Yosemite'].map((dest) => (
                <button
                  key={dest}
                  onClick={() => handleDestinationSelect(dest)}
                  className="px-4 py-2 bg-steel-100 rounded-full hover:bg-steel-100 hover:text-sapphire-600 transition-colors"
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Destination Insights */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setStep(1)} className="text-steel-700 hover:underline">
              ← Change destination
            </button>
            <h2 className="text-2xl font-bold">{selectedDestination}</h2>
            <div />
          </div>

          {/* Seasonal Context */}
          {seasonalLoading ? (
            <div className="bg-pearl-100 rounded-lg p-6 animate-pulse">
              <div className="h-6 bg-steel-200 rounded w-1/3 mb-4" />
              <div className="h-4 bg-steel-200 rounded w-2/3" />
            </div>
          ) : seasonal && (
            <div className={`rounded-lg p-6 ${
              seasonal.should_avoid
                ? 'bg-red-50 border border-red-200'
                : seasonal.is_ideal_time
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-yellow-50 border border-yellow-200'
            }`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">
                  {seasonal.should_avoid ? '⚠️' : seasonal.is_ideal_time ? '✅' : '📅'}
                </span>
                <div>
                  <h3 className="font-semibold text-lg">
                    {seasonal.should_avoid
                      ? 'Not recommended'
                      : seasonal.is_ideal_time
                        ? 'Great time to visit!'
                        : 'Good time to visit'}
                  </h3>
                  {seasonal.seasonal_note && (
                    <p className="text-steel-700 mt-1">{seasonal.seasonal_note}</p>
                  )}
                  {seasonal.warning && (
                    <p className="text-red-700 mt-2 font-medium">{seasonal.warning}</p>
                  )}
                  {seasonal.events?.length > 0 && (
                    <div className="mt-2">
                      <span className="font-medium">Events: </span>
                      {seasonal.events.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              {/* Tips */}
              {seasonal.tips?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-steel-200">
                  <h4 className="font-medium mb-2">Tips for this season:</h4>
                  <ul className="list-disc list-inside text-sm text-steel-700 space-y-1">
                    {seasonal.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Local Tips */}
              {seasonal.local_tips?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-steel-200">
                  <h4 className="font-medium mb-2">Local insider tips:</h4>
                  <ul className="list-disc list-inside text-sm text-steel-700 space-y-1">
                    {seasonal.local_tips.slice(0, 3).map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Social Insights */}
          {socialLoading ? (
            <div className="bg-pearl-100 rounded-lg p-6 animate-pulse">
              <div className="h-6 bg-steel-200 rounded w-1/4 mb-4" />
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-steel-200 rounded" />
                ))}
              </div>
            </div>
          ) : social?.combined_insights && (
            <div className="bg-white rounded-lg border border-steel-200 p-6">
              <h3 className="font-semibold text-lg mb-4">What people are doing</h3>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Trending Now */}
                {social.combined_insights.trending_now?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-steel-700 mb-2 flex items-center gap-2">
                      <span>🔥</span> Trending
                    </h4>
                    <ul className="space-y-2">
                      {social.combined_insights.trending_now.slice(0, 4).map((item, i) => (
                        <li key={i} className="text-sm">
                          <span className="font-medium">{item.name || item}</span>
                          {item.reason && (
                            <span className="text-steel-500 ml-1">- {item.reason}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Hidden Gems */}
                {social.combined_insights.hidden_gems?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-steel-700 mb-2 flex items-center gap-2">
                      <span>💎</span> Hidden Gems
                    </h4>
                    <ul className="space-y-2">
                      {social.combined_insights.hidden_gems.slice(0, 4).map((item, i) => (
                        <li key={i} className="text-sm">
                          {item.name || item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Must Visit */}
                {social.combined_insights.must_visit?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-steel-700 mb-2 flex items-center gap-2">
                      <span>⭐</span> Must Visit
                    </h4>
                    <ul className="space-y-2">
                      {social.combined_insights.must_visit.slice(0, 4).map((item, i) => (
                        <li key={i} className="text-sm">
                          <span className="font-medium">{item.name || item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Photo Spots */}
                {seasonal?.photo_spots?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-steel-700 mb-2 flex items-center gap-2">
                      <span>📸</span> Photo Spots
                    </h4>
                    <ul className="space-y-2">
                      {seasonal.photo_spots.slice(0, 4).map((spot, i) => (
                        <li key={i} className="text-sm">{spot}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Trip Dates */}
          <div className="bg-white rounded-lg border border-steel-200 p-6">
            <h3 className="font-semibold text-lg mb-4">When are you going?</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  className="w-full px-3 py-2 border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400"
                />
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="bg-white rounded-lg border border-steel-200 p-6">
            <h3 className="font-semibold text-lg mb-4">What are you interested in?</h3>
            <div className="flex flex-wrap gap-3">
              {interestOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => toggleInterest(option.id)}
                  className={`px-4 py-2 rounded-full border transition-colors ${
                    interests.includes(option.id)
                      ? 'bg-midnight-900 text-pearl-100 border-steel-600'
                      : 'bg-white text-steel-700 border-steel-300 hover:border-steel-400'
                  }`}
                >
                  <span className="mr-2">{option.icon}</span>
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Plan Button */}
          <button
            onClick={handleGeneratePlan}
            disabled={!startDate || !endDate}
            className="w-full py-4 bg-midnight-900 text-pearl-100 rounded-lg font-semibold text-lg hover:bg-midnight-700 disabled:bg-steel-300 disabled:cursor-not-allowed transition-colors"
          >
            Generate Smart Trip Plan
          </button>
        </div>
      )}

      {/* Step 3: Trip Plan */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setStep(2)} className="text-steel-700 hover:underline">
              ← Back to insights
            </button>
            <h2 className="text-2xl font-bold">Your Trip Plan</h2>
            <div />
          </div>

          {planLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-pearl-100 rounded-lg p-6 animate-pulse">
                  <div className="h-6 bg-steel-200 rounded w-1/4 mb-4" />
                  <div className="h-4 bg-steel-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-steel-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : quickPlan && (
            <div className="space-y-6">
              {/* Warnings */}
              {quickPlan.warnings?.length > 0 && (
                <div className="space-y-2">
                  {quickPlan.warnings.map((warning, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-lg ${
                        warning.level === 'high' ? 'bg-red-50 text-red-800' :
                        warning.level === 'medium' ? 'bg-yellow-50 text-yellow-800' :
                        'bg-sapphire-50 text-sapphire-800'
                      }`}
                    >
                      {warning.message}
                    </div>
                  ))}
                </div>
              )}

              {/* Pre-Trip Todos */}
              {quickPlan.todos?.pre_trip?.length > 0 && (
                <div className="bg-white rounded-lg border border-steel-200 p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <span>📋</span> Before You Go
                    <span className="text-sm font-normal text-steel-500">
                      ({quickPlan.todos.summary?.bookings_needed} bookings needed)
                    </span>
                  </h3>
                  <div className="space-y-3">
                    {quickPlan.todos.pre_trip.map((todo) => (
                      <div
                        key={todo.id}
                        className="flex items-start gap-3 p-3 bg-pearl-100 rounded-lg"
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-5 w-5 rounded border-steel-300 text-steel-700 focus:ring-sapphire-400"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{todo.title}</span>
                            {todo.priority === 'high' && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">High Priority</span>
                            )}
                          </div>
                          {todo.description && (
                            <p className="text-sm text-steel-600 mt-1">{todo.description}</p>
                          )}
                          {todo.action_url && (
                            <a
                              href={todo.action_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-steel-700 hover:underline mt-1 inline-block"
                            >
                              Book now →
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* During Trip Activities */}
              {quickPlan.todos?.during_trip?.length > 0 && (
                <div className="bg-white rounded-lg border border-steel-200 p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <span>🎯</span> Activities & Experiences
                  </h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {quickPlan.todos.during_trip.map((todo) => (
                      <div
                        key={todo.id}
                        className="flex items-start gap-3 p-3 bg-pearl-100 rounded-lg"
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-5 w-5 rounded border-steel-300 text-steel-700 focus:ring-sapphire-400"
                        />
                        <div>
                          <span className="font-medium">{todo.title}</span>
                          {todo.description && (
                            <p className="text-sm text-steel-500">{todo.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {quickPlan.recommendations && (
                <div className="bg-white rounded-lg border border-steel-200 p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <span>💡</span> Recommendations
                  </h3>

                  {/* Experiences */}
                  {quickPlan.recommendations.experiences?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium text-steel-700 mb-3">Bookable Experiences</h4>
                      <div className="grid md:grid-cols-2 gap-3">
                        {quickPlan.recommendations.experiences.slice(0, 4).map((exp, i) => (
                          <a
                            key={i}
                            href={exp.booking_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 border border-steel-200 rounded-lg hover:border-steel-400 transition-colors"
                          >
                            <div className="font-medium">{exp.name}</div>
                            {exp.price && (
                              <div className="text-sm text-steel-600">${exp.price}</div>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hidden Gems */}
                  {quickPlan.recommendations.hidden_gems?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-steel-700 mb-3">Hidden Gems</h4>
                      <div className="flex flex-wrap gap-2">
                        {quickPlan.recommendations.hidden_gems.map((gem, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-steel-100 text-steel-700 rounded-full text-sm"
                          >
                            💎 {gem.name || gem}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Nearby Destinations */}
              {seasonal?.nearby?.length > 0 && (
                <div className="bg-white rounded-lg border border-steel-200 p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <span>📍</span> Nearby Worth Visiting
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {seasonal.nearby.map((place, i) => (
                      <div key={i} className="p-3 bg-pearl-100 rounded-lg">
                        <div className="font-medium">{place.name}</div>
                        <div className="text-sm text-steel-500">{place.distance_miles} miles</div>
                        <div className="text-sm text-steel-600 mt-1">{place.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Save Trip Button */}
              <button
                onClick={() => createTripMutation.mutate({
                  destination: selectedDestination,
                  start_date: startDate,
                  end_date: endDate,
                  interests,
                  travelers: 1,
                  budget: 'medium',
                })}
                disabled={createTripMutation.isPending}
                className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold text-lg hover:bg-green-700 disabled:bg-steel-300 transition-colors"
              >
                {createTripMutation.isPending ? 'Saving...' : 'Save Trip to My Trips'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
