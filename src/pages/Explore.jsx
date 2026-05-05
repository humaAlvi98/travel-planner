import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import SearchBar from '../components/SearchBar'
import ActivityCard from '../components/ActivityCard'
import { activityService, plannerService, diagnosticService, citiesService, localInsightsService, tripService } from '../services/api'
import { useAuth } from '../context/AuthContext'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'attractions', label: 'Attractions' },
  { id: 'restaurants', label: 'Restaurants' },
  { id: 'outdoors', label: 'Outdoors' },
  { id: 'culture', label: 'Culture' },
  { id: 'nightlife', label: 'Nightlife' },
]

const vibeOptions = [
  { id: 'adventure', label: 'Adventure', icon: '🧗', desc: 'Hiking, outdoor activities' },
  { id: 'art', label: 'Art & Creative', icon: '🎨', desc: 'Museums, galleries, street art' },
  { id: 'foodie', label: 'Foodie', icon: '🍽️', desc: 'Local cuisine, markets' },
  { id: 'chill', label: 'Chill & Relax', icon: '🧘', desc: 'Beaches, spas, cafés' },
  { id: 'nightlife', label: 'Nightlife', icon: '🌙', desc: 'Bars, clubs, live music' },
  { id: 'romantic', label: 'Romantic', icon: '💕', desc: 'Couples experiences' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧', desc: 'Kid-friendly, parks' },
  { id: 'culture', label: 'Culture & History', icon: '🏛️', desc: 'Historic sites, heritage' },
  { id: 'unique', label: 'Unique & Quirky', icon: '💎', desc: 'Hidden gems' },
]

const cityHeroImages = {
  'paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80',
  'tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80',
  'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80',
  'new york': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80',
  'barcelona': 'https://images.unsplash.com/photo-1583422409516-2895a77efbed?w=1200&q=80',
  'amsterdam': 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1200&q=80',
  'rome': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1200&q=80',
  'london': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80',
  'kyoto': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&q=80',
  'sydney': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=1200&q=80',
  'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80',
  'joshua tree': 'https://images.unsplash.com/photo-1527549993586-dff825b37782?w=1200&q=80',
  'yosemite': 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1200&q=80',
  'sedona': 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&q=80',
  'grand canyon': 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=1200&q=80',
  'marrakech': 'https://images.unsplash.com/photo-1597212720158-8a4c95bfe0cd?w=1200&q=80',
  'prague': 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=1200&q=80',
  'iceland': 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1200&q=80',
  'maui': 'https://images.unsplash.com/photo-1542259009477-d625272157b7?w=1200&q=80',
}

const getHeroImage = (cityName) => {
  const key = cityName?.toLowerCase()
  return cityHeroImages[key] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80'
}

export default function Explore() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const cityParam = searchParams.get('city') || ''

  const [city, setCity] = useState(cityParam)
  const [category, setCategory] = useState('all')
  const [showPlanModal, setShowPlanModal] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedVibes, setSelectedVibes] = useState([])
  const [tripName, setTripName] = useState('')
  const [isCreatingTrip, setIsCreatingTrip] = useState(false)

  const cityName = city ? city.split(',')[0].trim() : ''

  const { data: regions } = useQuery({
    queryKey: ['regions'],
    queryFn: citiesService.getRegions,
  })

  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['activities', city, category],
    queryFn: () => activityService.search(city, category === 'all' ? null : category),
    enabled: !!city,
  })

  const { data: seasonal } = useQuery({
    queryKey: ['seasonal', cityName],
    queryFn: () => plannerService.getSeasonal(cityName),
    enabled: !!cityName,
  })

  const { data: cityVibes } = useQuery({
    queryKey: ['cityVibes', cityName],
    queryFn: () => citiesService.getVibes(cityName),
    enabled: !!cityName,
    staleTime: 30 * 60 * 1000,
  })

  const { data: enrichment } = useQuery({
    queryKey: ['enrichment', cityName],
    queryFn: () => localInsightsService.enrichCity(cityName),
    enabled: !!cityName,
    staleTime: 30 * 60 * 1000,
  })

  const { data: localInsights } = useQuery({
    queryKey: ['localInsights', cityName],
    queryFn: () => localInsightsService.getInsights(cityName),
    enabled: !!cityName,
  })

  useEffect(() => {
    if (cityParam) setCity(cityParam)
  }, [cityParam])

  const handleSearch = (newCity) => {
    setCity(newCity)
    setSearchParams({ city: newCity })
  }

  const handleQuickPick = (dest) => {
    setCity(dest)
    setSearchParams({ city: dest })
  }

  const toggleVibe = (id) => {
    setSelectedVibes(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleCreateTrip = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (!startDate || !endDate || selectedVibes.length === 0) return

    setIsCreatingTrip(true)
    try {
      const trip = await tripService.planWithVibes({
        name: tripName || `${cityName} Trip`,
        city: cityName,
        startDate,
        endDate,
        vibes: selectedVibes,
      })
      navigate(`/trip/${trip.id}`)
    } catch (error) {
      console.error('Failed to create trip:', error)
    } finally {
      setIsCreatingTrip(false)
    }
  }

  const contentClass = 'max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12'

  // No city selected - Discovery landing
  if (!city) {
    return (
      <div className={contentClass}>
        <div className="text-center py-8 md:py-10">
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-midnight-900 mb-2">Where to next?</h1>
          <p className="text-steel-500 mb-6">Discover your next adventure</p>
          <div className="max-w-xl mx-auto">
            <SearchBar initialCity={city} onSearch={handleSearch} />
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl md:text-2xl font-semibold text-midnight-900 mb-4">Popular Destinations</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Joshua Tree', img: 'https://images.unsplash.com/photo-1527549993586-dff825b37782?w=400&h=300&fit=crop' },
              { name: 'Paris', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=300&fit=crop' },
              { name: 'Tokyo', img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=300&fit=crop' },
              { name: 'Bali', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop' },
              { name: 'New York', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=300&fit=crop' },
              { name: 'Barcelona', img: 'https://images.unsplash.com/photo-1583422409516-2895a77efbed?w=400&h=300&fit=crop' },
              { name: 'Grand Canyon', img: 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=400&h=300&fit=crop' },
              { name: 'Amsterdam', img: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=400&h=300&fit=crop' },
            ].map((dest) => (
              <button
                key={dest.name}
                onClick={() => handleQuickPick(dest.name)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
              >
                <img src={dest.img} alt={dest.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="font-display text-white font-semibold text-lg">{dest.name}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-midnight-900 mb-3">More to Explore</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {['Yosemite', 'Rome', 'Kyoto', 'Sedona', 'Marrakech', 'Sydney', 'London', 'Dubai', 'Iceland', 'Maui', 'Prague', 'Lisbon'].map((dest) => (
              <button
                key={dest}
                onClick={() => handleQuickPick(dest)}
                className="px-4 py-3 bg-white rounded-xl border border-steel-200 text-steel-700 hover:border-sapphire-300 hover:text-midnight-900 transition-colors text-sm font-medium"
              >
                {dest}
              </button>
            ))}
          </div>
        </div>

        {regions && (
          <div className="text-center py-6">
            <p className="text-sm text-steel-500 mb-3">Browse by region</p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {regions.slice(0, 10).map((region) => (
                <button
                  key={region.region}
                  onClick={() => navigate(`/region/${encodeURIComponent(region.region)}`)}
                  className="text-steel-600 hover:text-midnight-900 transition-colors"
                >
                  {region.region}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // City selected - Unified exploration experience
  return (
    <div className={contentClass}>
      <div className="relative h-[45vh] min-h-[340px] rounded-xl overflow-hidden mb-6">
        <img
          src={getHeroImage(cityName)}
          alt={cityName}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />

        <div className="absolute inset-0 flex flex-col justify-end p-6 lg:p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {cityVibes?.character?.slice(0, 4).map((trait, i) => (
              <span key={i} className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm text-white border border-white/20">
                {trait}
              </span>
            ))}
          </div>

          <div className="flex items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl lg:text-6xl font-semibold text-white mb-3">{cityName}</h1>
              <p className="text-pearl-300 text-lg max-w-2xl">
                {enrichment?.description?.slice(0, 150) || `Discover the best of ${cityName}`}
                {enrichment?.description?.length > 150 ? '...' : ''}
              </p>
            </div>

            {/* Plan Trip CTA */}
            <button
              onClick={() => setShowPlanModal(true)}
              className="flex-shrink-0 px-8 py-4 bg-white text-midnight-900 rounded-xl font-semibold text-lg hover:bg-pearl-200 transition-colors shadow-xl flex items-center gap-2"
            >
              Plan Trip
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6">
        {seasonal && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
            seasonal.is_ideal_time ? 'bg-green-100 text-green-700' :
            seasonal.should_avoid ? 'bg-red-100 text-red-700' :
            'bg-sapphire-50 text-sapphire-700'
          }`}>
            <span>{seasonal.is_ideal_time ? '☀️' : seasonal.should_avoid ? '⚠️' : '🌤️'}</span>
            <span className="text-sm font-medium">
              {seasonal.is_ideal_time ? 'Perfect time to visit' : seasonal.should_avoid ? 'Off-season' : 'Good time'}
            </span>
          </div>
        )}
        {enrichment?.country_info?.languages?.[0] && (
          <div className="flex items-center gap-2 text-steel-600">
            <span>🗣️</span>
            <span className="text-sm">{enrichment.country_info.languages[0]}</span>
          </div>
        )}
        {enrichment?.country_info?.currencies?.[0] && (
          <div className="flex items-center gap-2 text-steel-600">
            <span>💰</span>
            <span className="text-sm">{enrichment.country_info.currencies[0].code}</span>
          </div>
        )}
        {seasonal?.best_months && (
          <div className="flex items-center gap-2 text-steel-600">
            <span>📅</span>
            <span className="text-sm">Best: {seasonal.best_months.slice(0, 3).join(', ')}</span>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Perfect For (Vibes) */}
          {cityVibes?.vibes?.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4">{cityName} is perfect for...</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {cityVibes.vibes.slice(0, 3).map((v, i) => {
                  const vibeData = vibeOptions.find(vo => vo.id === v.vibe) || vibeOptions[i]
                  const vibeActivities = cityVibes.activities?.[v.vibe] || []
                  return (
                    <div key={i} className="bg-white rounded-xl border border-steel-200 p-5 hover:border-sapphire-200 hover:shadow-md transition-all">
                      {v.strength === 'recommended' && (
                        <span className="inline-block px-2 py-0.5 bg-sapphire-50 text-sapphire-700 text-xs font-medium rounded-full mb-3">
                          Top Pick
                        </span>
                      )}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-2xl">{vibeData?.icon}</span>
                        <h3 className="font-semibold text-midnight-900">{vibeData?.label}</h3>
                      </div>
                      {vibeActivities.length > 0 ? (
                        <ul className="space-y-1.5">
                          {vibeActivities.slice(0, 3).map((activity, ai) => (
                            <li key={ai} className="text-sm text-steel-600 flex items-start gap-2">
                              <span className="w-1 h-1 rounded-full bg-sapphire-400 mt-2 flex-shrink-0"></span>
                              {activity}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-steel-500">{vibeData?.desc}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Must-See */}
          {cityVibes?.staples?.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4">Must-See in {cityName}</h2>
              <div className="bg-pearl-200 rounded-xl p-5 border border-steel-200">
                <div className="grid sm:grid-cols-2 gap-3">
                  {cityVibes.staples.slice(0, 8).map((staple, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white rounded-lg p-3">
                      <span className="w-7 h-7 rounded-lg bg-steel-100 flex items-center justify-center text-steel-700 font-semibold text-xs">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-midnight-900">{staple}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Things to Do */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-midnight-900">Things to Do</h2>
              <div className="flex gap-2 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      category === cat.id
                        ? 'bg-midnight-900 text-white'
                        : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {activitiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-48 animate-pulse">
                    <div className="h-32 bg-steel-100 rounded-t-xl"></div>
                    <div className="p-3 space-y-2">
                      <div className="h-4 bg-steel-100 rounded w-3/4"></div>
                      <div className="h-3 bg-steel-100 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activities?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activities.slice(0, 8).map((activity) => (
                  <ActivityCard key={activity.id} activity={activity} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-pearl-100 rounded-xl">
                <p className="text-steel-500">No activities found for this category.</p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Sticky Plan Card */}
          <div className="sticky top-4">
            <div className="bg-midnight-900 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="text-xl font-bold mb-2">Ready to go?</h3>
              <p className="text-steel-400 text-sm mb-4">
                Create your personalized {cityName} itinerary with AI-powered recommendations.
              </p>
              <button
                onClick={() => setShowPlanModal(true)}
                className="w-full py-3 bg-sapphire-500 text-white font-semibold rounded-xl hover:bg-sapphire-600 transition-colors"
              >
                Start Planning
              </button>
            </div>

            {/* Local Tips */}
            {localInsights?.insights?.length > 0 && (
              <div className="bg-white rounded-xl border border-steel-200 p-5 mt-6">
                <h3 className="font-semibold text-midnight-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-steel-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                  Local Tips
                </h3>
                <div className="space-y-4">
                  {localInsights.insights.slice(0, 2).map((insight, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-steel-100 flex items-center justify-center text-steel-700 font-medium text-sm flex-shrink-0">
                        {insight.contributor_name?.charAt(0) || 'L'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-midnight-900">{insight.contributor_name}</p>
                        {insight.tips?.slice(0, 1).map((tip, i) => (
                          <p key={i} className="text-sm text-steel-600 mt-1">{tip.content}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan Trip Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            {/* Modal Header with Image */}
            <div className="relative h-40">
              <img
                src={getHeroImage(cityName)}
                alt={cityName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
              <button
                onClick={() => setShowPlanModal(false)}
                className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="absolute bottom-4 left-6">
                <h2 className="font-display text-2xl font-semibold text-white">Plan your {cityName} trip</h2>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5">
              {/* Trip Name */}
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">Trip Name</label>
                <input
                  type="text"
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  placeholder={`My ${cityName} Adventure`}
                  className="w-full px-4 py-3 bg-steel-50 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-400"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-2">Start</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-3 bg-steel-50 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-2">End</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate}
                    className="w-full px-4 py-3 bg-steel-50 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-400"
                  />
                </div>
              </div>

              {/* Vibes */}
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">Your travel style</label>
                <div className="flex flex-wrap gap-2">
                  {vibeOptions.map((vibe) => {
                    const isSelected = selectedVibes.includes(vibe.id)
                    const isRecommended = cityVibes?.vibes?.some(v => v.vibe === vibe.id)
                    return (
                      <button
                        key={vibe.id}
                        onClick={() => toggleVibe(vibe.id)}
                        className={`relative px-3 py-2 rounded-xl border-2 transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'border-sapphire-400 bg-sapphire-50 text-sapphire-700'
                            : 'border-steel-200 hover:border-steel-300 text-steel-600'
                        }`}
                      >
                        {isRecommended && !isSelected && (
                          <span className="absolute -top-1 -right-1 w-2 h-2 bg-sapphire-500 rounded-full"></span>
                        )}
                        <span>{vibe.icon}</span>
                        <span className="text-sm">{vibe.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Create Button */}
              <button
                onClick={handleCreateTrip}
                disabled={!startDate || !endDate || selectedVibes.length === 0 || isCreatingTrip}
                className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
                  !startDate || !endDate || selectedVibes.length === 0
                    ? 'bg-steel-100 text-steel-400 cursor-not-allowed'
                    : 'bg-sapphire-500 text-white hover:bg-sapphire-600 shadow-lg'
                }`}
              >
                {isCreatingTrip ? 'Creating...' : 'Create My Trip'}
              </button>

              {!user && (
                <p className="text-center text-sm text-steel-500">
                  <a href="/login" className="text-sapphire-500 font-medium">Log in</a> to save your trip
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
