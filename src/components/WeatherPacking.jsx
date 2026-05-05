import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { tripService } from '../services/api'

// LocalStorage key for packing items
const getStorageKey = (tripId) => `packing_${tripId}`

export default function WeatherPacking({ tripId }) {
  const [activeTab, setActiveTab] = useState('weather')
  const [packingItems, setPackingItems] = useState(null)
  const [showAddItem, setShowAddItem] = useState(false)
  const [newItemName, setNewItemName] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('misc')

  const { data: weather, isLoading: weatherLoading } = useQuery({
    queryKey: ['weather', tripId],
    queryFn: () => tripService.getWeather(tripId),
    enabled: !!tripId,
  })

  const { data: packing, isLoading: packingLoading } = useQuery({
    queryKey: ['packing', tripId],
    queryFn: () => tripService.getPacking(tripId),
    enabled: !!tripId,
  })

  // Initialize packing items from localStorage or API data
  useEffect(() => {
    if (!packing?.items) return

    // Try to load saved state from localStorage
    const saved = localStorage.getItem(getStorageKey(tripId))
    if (saved) {
      try {
        const savedItems = JSON.parse(saved)
        // Merge saved checked state with fresh API data (in case new items were added)
        const merged = { ...packing.items }
        for (const category of Object.keys(merged)) {
          merged[category] = merged[category].map(item => {
            const savedCategory = savedItems[category] || []
            const savedItem = savedCategory.find(s => s.name === item.name)
            return savedItem ? { ...item, checked: savedItem.checked } : item
          })
          // Add any custom items that were saved but not in API response
          const customItems = (savedItems[category] || []).filter(
            s => s.isCustom && !merged[category].find(m => m.name === s.name)
          )
          merged[category] = [...merged[category], ...customItems]
        }
        // Add any custom categories that might exist in saved but not in API
        for (const category of Object.keys(savedItems)) {
          if (!merged[category]) {
            merged[category] = savedItems[category]
          }
        }
        setPackingItems(merged)
      } catch (e) {
        setPackingItems(packing.items)
      }
    } else {
      setPackingItems(packing.items)
    }
  }, [packing, tripId])

  // Save to localStorage whenever packingItems changes
  useEffect(() => {
    if (packingItems && tripId) {
      localStorage.setItem(getStorageKey(tripId), JSON.stringify(packingItems))
    }
  }, [packingItems, tripId])

  const toggleItem = (category, index) => {
    setPackingItems(prev => ({
      ...prev,
      [category]: prev[category].map((item, i) =>
        i === index ? { ...item, checked: !item.checked } : item
      )
    }))
  }

  const addCustomItem = () => {
    if (!newItemName.trim()) return

    setPackingItems(prev => ({
      ...prev,
      [newItemCategory]: [
        ...(prev[newItemCategory] || []),
        { name: newItemName.trim(), checked: false, isCustom: true }
      ]
    }))
    setNewItemName('')
    setShowAddItem(false)
  }

  const removeItem = (category, index) => {
    setPackingItems(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }))
  }

  const getProgress = () => {
    if (!packingItems) return 0
    const allItems = Object.values(packingItems).flat()
    const checked = allItems.filter(item => item.checked).length
    return Math.round((checked / allItems.length) * 100)
  }

  return (
    <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-steel-200">
        <button
          onClick={() => setActiveTab('weather')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'weather'
              ? 'bg-sapphire-50 text-steel-700 border-b-2 border-steel-600'
              : 'text-steel-600 hover:bg-pearl-100'
          }`}
        >
          Weather
        </button>
        <button
          onClick={() => setActiveTab('packing')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'packing'
              ? 'bg-sapphire-50 text-steel-700 border-b-2 border-steel-600'
              : 'text-steel-600 hover:bg-pearl-100'
          }`}
        >
          Packing List {packingItems && `(${getProgress()}%)`}
        </button>
      </div>

      {/* Weather Tab */}
      {activeTab === 'weather' && (
        <div className="p-4">
          {weatherLoading ? (
            <div className="text-center py-8 text-steel-500">Loading weather...</div>
          ) : weather?.note ? (
            <div className="text-center py-8 text-steel-500">
              <div className="text-3xl mb-2">🌤️</div>
              <p>{weather.note}</p>
            </div>
          ) : weather?.forecast?.length > 0 ? (
            <div className="space-y-3">
              {weather.forecast.slice(0, 7).map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between p-3 bg-pearl-100 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{day.icon}</span>
                    <div>
                      <div className="font-medium">
                        {new Date(day.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                      <div className="text-sm text-steel-500">{day.description}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
                    </div>
                    {day.precipitation > 0 && (
                      <div className="text-sm text-sapphire-500">
                        {day.precipitation}mm rain
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-steel-500">
              <div className="text-3xl mb-2">🌡️</div>
              <p>No weather data available</p>
            </div>
          )}
        </div>
      )}

      {/* Packing Tab */}
      {activeTab === 'packing' && (
        <div className="p-4">
          {packingLoading ? (
            <div className="text-center py-8 text-steel-500">Generating packing list...</div>
          ) : packingItems ? (
            <div className="space-y-4">
              {/* Weather Summary */}
              {packing?.weather_summary && (
                <div className="bg-sapphire-50 rounded-lg p-3 text-sm">
                  <div className="font-medium text-blue-800 mb-1">Weather-based suggestions</div>
                  <div className="text-steel-700">
                    Temps: {packing.weather_summary.minTemp}° - {packing.weather_summary.maxTemp}°C
                    {packing.weather_summary.hasRain && ' • Rain expected'}
                    {packing.weather_summary.hasSnow && ' • Snow expected'}
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-sm text-steel-600 mb-1">
                  <span>Packing progress</span>
                  <span>{getProgress()}%</span>
                </div>
                <div className="h-2 bg-steel-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all"
                    style={{ width: `${getProgress()}%` }}
                  />
                </div>
              </div>

              {/* Add Custom Item */}
              {!showAddItem ? (
                <button
                  onClick={() => setShowAddItem(true)}
                  className="w-full py-2 border-2 border-dashed border-steel-300 rounded-lg text-steel-500 hover:border-steel-400 hover:text-sapphire-500 transition-colors text-sm"
                >
                  + Add custom item
                </button>
              ) : (
                <div className="bg-pearl-100 rounded-lg p-3 space-y-2">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Item name..."
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg text-sm focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && addCustomItem()}
                  />
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg text-sm"
                  >
                    {packingItems && Object.keys(packingItems).map(cat => (
                      <option key={cat} value={cat}>{cat.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setShowAddItem(false); setNewItemName('') }}
                      className="flex-1 px-3 py-1.5 border border-steel-300 rounded-lg text-sm hover:bg-steel-100"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addCustomItem}
                      disabled={!newItemName.trim()}
                      className="flex-1 px-3 py-1.5 bg-midnight-900 text-pearl-100 rounded-lg text-sm hover:bg-midnight-700 disabled:opacity-50"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              {/* Item Categories */}
              {Object.entries(packingItems).map(([category, items]) => (
                items.length > 0 && (
                  <div key={category}>
                    <h4 className="font-medium text-midnight-900 capitalize mb-2">
                      {category.replace(/_/g, ' ')}
                    </h4>
                    <div className="space-y-1">
                      {items.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 rounded hover:bg-pearl-100 group"
                        >
                          <label className="flex items-center gap-2 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => toggleItem(category, index)}
                              className="w-4 h-4 rounded border-steel-300 text-steel-700"
                            />
                            <span className={item.checked ? 'line-through text-steel-400' : ''}>
                              {item.name}
                            </span>
                            {item.isCustom && (
                              <span className="text-xs bg-steel-100 text-steel-700 px-1.5 py-0.5 rounded">
                                custom
                              </span>
                            )}
                          </label>
                          {item.isCustom && (
                            <button
                              onClick={() => removeItem(category, index)}
                              className="text-steel-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                              title="Remove item"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-steel-500">
              <div className="text-3xl mb-2">🎒</div>
              <p>Could not generate packing list</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
