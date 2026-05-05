import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { citiesService } from '../services/api'

// Region center coordinates for map
const regionCenters = {
  'Africa': { lat: 0, lng: 20, zoom: 3 },
  'Asia': { lat: 35, lng: 100, zoom: 3 },
  'Caribbean': { lat: 18, lng: -70, zoom: 5 },
  'Central America': { lat: 15, lng: -87, zoom: 5 },
  'Central Europe': { lat: 50, lng: 10, zoom: 5 },
  'Eastern Europe': { lat: 50, lng: 30, zoom: 4 },
  'Mediterranean': { lat: 40, lng: 15, zoom: 5 },
  'Middle East': { lat: 30, lng: 45, zoom: 4 },
  'North America': { lat: 45, lng: -100, zoom: 3 },
  'Oceania': { lat: -25, lng: 140, zoom: 3 },
  'Scandinavia': { lat: 62, lng: 15, zoom: 4 },
  'South America': { lat: -15, lng: -60, zoom: 3 },
  'Southeast Asia': { lat: 10, lng: 110, zoom: 4 },
  'Western Europe': { lat: 48, lng: 2, zoom: 5 },
}

// Custom marker icon
const createMarkerIcon = (isSelected) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 24px;
      height: 24px;
      background: ${isSelected ? '#f59e0b' : '#ef4444'};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      cursor: pointer;
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

export default function Region() {
  const { regionName } = useParams()
  const navigate = useNavigate()
  const decodedRegion = decodeURIComponent(regionName)
  const [selectedCity, setSelectedCity] = useState(null)

  // Get region center
  const regionCenter = regionCenters[decodedRegion] || { lat: 20, lng: 0, zoom: 2 }

  // Fetch cities for this region
  const { data: cities, isLoading } = useQuery({
    queryKey: ['cities', decodedRegion],
    queryFn: () => citiesService.getAll(decodedRegion),
  })

  // Group cities by country
  const citiesByCountry = cities?.reduce((acc, city) => {
    const country = city.country || 'Other'
    if (!acc[country]) acc[country] = []
    acc[country].push(city)
    return acc
  }, {}) || {}

  const handleCityClick = (cityName) => {
    navigate(`/city/${encodeURIComponent(cityName)}`)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sapphire-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto pt-6">
      {/* Compact Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Link to="/explore" className="text-steel-400 hover:text-steel-700 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="font-display text-2xl font-semibold text-midnight-900">{decodedRegion}</h1>
            <p className="text-sm text-steel-500">{cities?.length || 0} destinations</p>
          </div>
        </div>
      </div>

      {/* Main Content - Map + City List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-steel-200 overflow-hidden" style={{ height: '500px' }}>
          <MapContainer
            center={[regionCenter.lat, regionCenter.lng]}
            zoom={regionCenter.zoom}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {cities?.filter(city => city.latitude && city.longitude).map((city) => (
              <Marker
                key={city.city}
                position={[city.latitude, city.longitude]}
                icon={createMarkerIcon(selectedCity === city.city)}
                eventHandlers={{
                  click: () => setSelectedCity(city.city),
                }}
              >
                <Popup>
                  <div className="text-center min-w-[120px]">
                    <p className="font-semibold">{city.city}</p>
                    <p className="text-xs text-steel-500">{city.country}</p>
                    <button
                      onClick={() => handleCityClick(city.city)}
                      className="mt-2 px-3 py-1 bg-steel-600 text-white text-xs rounded-full hover:bg-sapphire-600"
                    >
                      Explore →
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* City List - Professional Design */}
        <div className="bg-white rounded-xl border border-steel-200 overflow-hidden flex flex-col" style={{ height: '500px' }}>
          {/* Header */}
          <div className="px-4 py-3 border-b border-steel-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="font-semibold text-midnight-900">Destinations</h2>
            <p className="text-xs text-steel-500">{cities?.length || 0} cities to explore</p>
          </div>

          {/* Scrollable List */}
          <div className="flex-1 overflow-y-auto p-3">
            <div className="space-y-4">
              {Object.entries(citiesByCountry).map(([country, countryCities]) => (
                <div key={country}>
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span className="text-xs font-semibold text-steel-500 uppercase tracking-wider">{country}</span>
                    <span className="text-xs text-steel-400">({countryCities.length})</span>
                  </div>
                  <div className="space-y-1">
                    {countryCities.map((city) => (
                      <button
                        key={city.city}
                        onClick={() => handleCityClick(city.city)}
                        onMouseEnter={() => setSelectedCity(city.city)}
                        onMouseLeave={() => setSelectedCity(null)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-center justify-between group ${
                          selectedCity === city.city
                            ? 'bg-sapphire-50 border border-sapphire-200 shadow-sm'
                            : 'hover:bg-pearl-100 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                            selectedCity === city.city
                              ? 'bg-sapphire-100 text-sapphire-600'
                              : 'bg-steel-100 text-steel-500 group-hover:bg-steel-200'
                          }`}>
                            📍
                          </div>
                          <div>
                            <span className={`font-medium block ${
                              selectedCity === city.city ? 'text-sapphire-700' : 'text-midnight-900'
                            }`}>{city.city}</span>
                            {city.vibes && city.vibes.length > 0 && (
                              <span className="text-xs text-steel-400 line-clamp-1">
                                {city.vibes.slice(0, 2).join(' • ')}
                              </span>
                            )}
                          </div>
                        </div>
                        <svg
                          className={`w-4 h-4 transition-all ${
                            selectedCity === city.city
                              ? 'opacity-100 text-sapphire-500 translate-x-0'
                              : 'opacity-0 group-hover:opacity-50 -translate-x-1 group-hover:translate-x-0'
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {Object.keys(citiesByCountry).length === 0 && (
              <div className="text-center py-8 text-steel-500">
                <div className="text-4xl mb-3">🌍</div>
                <p className="font-medium">No cities found in this region</p>
                <p className="text-sm text-steel-400 mt-1">Be the first to add one!</p>
              </div>
            )}
          </div>

          {/* Request City Footer */}
          <div className="px-4 py-3 border-t border-steel-100 bg-pearl-100">
            <Link
              to={`/contribute?region=${encodeURIComponent(decodedRegion)}`}
              className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-steel-600 hover:text-sapphire-600 hover:bg-sapphire-50 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Request a city
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
