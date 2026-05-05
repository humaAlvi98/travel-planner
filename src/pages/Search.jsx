import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import SearchBar from '../components/SearchBar'
import ActivityCard from '../components/ActivityCard'
import { activityService, recommendationService, diagnosticService } from '../services/api'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'attractions', label: 'Attractions' },
  { id: 'restaurants', label: 'Restaurants' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'outdoors', label: 'Outdoors' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'culture', label: 'Culture' },
]

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const cityParam = searchParams.get('city') || ''
  const [city, setCity] = useState(cityParam)
  const [category, setCategory] = useState('all')
  const [showAI, setShowAI] = useState(false)
  const [showSocial, setShowSocial] = useState(false)

  const { data: activities, isLoading, error } = useQuery({
    queryKey: ['activities', city, category],
    queryFn: () => activityService.search(city, category === 'all' ? null : category),
    enabled: !!city,
  })

  const { data: aiSuggestions, isLoading: aiLoading } = useQuery({
    queryKey: ['ai-suggestions', city],
    queryFn: () => recommendationService.getSuggestions(city, {}),
    enabled: !!city && showAI,
  })

  // Extract just the city name for social search (e.g., "Joshua Tree" from "Joshua Tree, CA, USA")
  const cityName = city.split(',')[0].trim()

  const { data: socialData, isLoading: socialLoading } = useQuery({
    queryKey: ['social-insights', cityName],
    queryFn: () => diagnosticService.getSocial(cityName, true), // comprehensive=true
    enabled: !!city && showSocial,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  })

  const handleSearch = (newCity) => {
    setCity(newCity)
    setSearchParams({ city: newCity })
  }

  useEffect(() => {
    if (cityParam) {
      setCity(cityParam)
    }
  }, [cityParam])

  return (
    <div>
      <div className="flex justify-center mb-8">
        <SearchBar initialCity={city} onSearch={handleSearch} />
      </div>

      {city && (
        <>
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    category === cat.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-steel-600 hover:bg-steel-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowSocial(!showSocial)}
                className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 ${
                  showSocial ? 'bg-midnight-900 text-pearl-100' : 'bg-white text-steel-600 hover:bg-steel-100'
                }`}
              >
                <span>📱</span>
                <span>Social Insights</span>
              </button>
              <button
                onClick={() => setShowAI(!showAI)}
                className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 ${
                  showAI ? 'bg-midnight-900 text-pearl-100' : 'bg-white text-steel-600 hover:bg-steel-100'
                }`}
              >
                <span>🤖</span>
                <span>AI Suggestions</span>
              </button>
            </div>
          </div>

          {showSocial && (
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 mb-8 border border-steel-100">
              <h2 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <span>📱</span>
                <span>What People Are Saying About {cityName}</span>
              </h2>
              {socialLoading ? (
                <div className="flex items-center gap-2 text-steel-700">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-steel-600"></div>
                  <span>Searching social media...</span>
                </div>
              ) : socialData ? (
                <div className="space-y-6">
                  {/* Reddit Posts */}
                  {socialData.reddit?.top_posts?.length > 0 && (
                    <div>
                      <h3 className="font-medium text-midnight-800 mb-3 flex items-center gap-2">
                        <span className="text-sapphire-500">🔥</span> Reddit Discussions
                      </h3>
                      <div className="space-y-3">
                        {socialData.reddit.top_posts.slice(0, 5).map((post, i) => (
                          <a
                            key={i}
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block bg-white rounded-lg p-4 hover:shadow-md transition-shadow border border-steel-100"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-midnight-900 line-clamp-2">{post.title}</p>
                                <p className="text-sm text-steel-500 mt-1">r/{post.subreddit}</p>
                                {post.text_preview && (
                                  <p className="text-sm text-steel-600 mt-2 line-clamp-2">{post.text_preview}</p>
                                )}
                              </div>
                              <div className="flex flex-col items-end text-sm text-steel-500">
                                <span className="flex items-center gap-1">
                                  <span>⬆️</span> {post.score?.toLocaleString()}
                                </span>
                                <span className="flex items-center gap-1">
                                  <span>💬</span> {post.comments}
                                </span>
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instagram Trends */}
                  {socialData.instagram_trends && (
                    <div>
                      <h3 className="font-medium text-midnight-800 mb-3 flex items-center gap-2">
                        <span className="text-pink-500">📸</span> Instagram Trends
                      </h3>
                      <div className="bg-white rounded-lg p-4 border border-steel-100">
                        {socialData.instagram_trends.popular_hashtags?.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-steel-500 mb-2">Popular Hashtags:</p>
                            <div className="flex flex-wrap gap-2">
                              {socialData.instagram_trends.popular_hashtags.map((tag, i) => (
                                <span key={i} className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {socialData.instagram_trends.trending_spots?.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-steel-500 mb-2">Trending Photo Spots:</p>
                            <ul className="text-sm text-steel-700 space-y-2">
                              {socialData.instagram_trends.trending_spots.map((spot, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span>📍</span>
                                  <div>
                                    <span className="font-medium">{typeof spot === 'string' ? spot : spot.name}</span>
                                    {spot.why_popular && (
                                      <span className="text-steel-500"> - {spot.why_popular}</span>
                                    )}
                                    {spot.best_for && (
                                      <span className="text-xs text-pink-600 ml-2">({spot.best_for})</span>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {(socialData.instagram_trends.timing_tips || socialData.instagram_trends.best_times) && (
                          <p className="text-sm text-steel-600">
                            <span className="font-medium">Best time for photos:</span> {socialData.instagram_trends.timing_tips || socialData.instagram_trends.best_times}
                          </p>
                        )}
                        {/* Influencer Favorites */}
                        {socialData.instagram_trends.influencer_favorites?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm text-steel-500 mb-2">Influencer Favorites:</p>
                            <div className="flex flex-wrap gap-2">
                              {socialData.instagram_trends.influencer_favorites.map((fav, i) => (
                                <span key={i} className="px-3 py-1 bg-steel-100 text-purple-700 rounded-full text-sm">
                                  {typeof fav === 'string' ? fav : fav.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TikTok Trends */}
                  {socialData.tiktok_trends && (
                    <div>
                      <h3 className="font-medium text-midnight-800 mb-3 flex items-center gap-2">
                        <span>🎵</span> TikTok Trends
                      </h3>
                      <div className="bg-white rounded-lg p-4 border border-steel-100 space-y-3">
                        {/* Viral Spots */}
                        {socialData.tiktok_trends.viral_spots?.length > 0 && (
                          <div>
                            <p className="text-sm text-steel-500 mb-2">Viral Spots:</p>
                            <ul className="text-sm text-steel-700 space-y-1">
                              {socialData.tiktok_trends.viral_spots.map((spot, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span>🔥</span>
                                  <span>
                                    <span className="font-medium">{typeof spot === 'string' ? spot : spot.name}</span>
                                    {spot.why_viral && <span className="text-steel-500"> - {spot.why_viral}</span>}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {/* Trending Activities */}
                        {socialData.tiktok_trends.trending_activities?.length > 0 && (
                          <div>
                            <p className="text-sm text-steel-500 mb-2">Trending Activities:</p>
                            <div className="flex flex-wrap gap-2">
                              {socialData.tiktok_trends.trending_activities.map((activity, i) => (
                                <span key={i} className="px-3 py-1 bg-steel-100 text-steel-700 rounded-full text-sm">
                                  {typeof activity === 'string' ? activity : activity.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* Hidden Gems */}
                        {socialData.tiktok_trends.hidden_gems_discovered?.length > 0 && (
                          <div>
                            <p className="text-sm text-steel-500 mb-2">Hidden Gems Discovered:</p>
                            <ul className="text-sm text-steel-700 space-y-1">
                              {socialData.tiktok_trends.hidden_gems_discovered.map((gem, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <span>💎</span> {typeof gem === 'string' ? gem : gem.name}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Travel Blog Mentions */}
                  {socialData.travel_content?.top_mentions?.length > 0 && (
                    <div>
                      <h3 className="font-medium text-midnight-800 mb-3 flex items-center gap-2">
                        <span>✈️</span> Travel Blog Highlights
                      </h3>
                      <div className="bg-white rounded-lg p-4 border border-steel-100">
                        <ul className="text-sm text-steel-700 space-y-2">
                          {socialData.travel_content.top_mentions.map((mention, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-sapphire-500">•</span>
                              <span>{mention}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Sources */}
                  <p className="text-xs text-steel-400 mt-4">
                    Sources: {socialData.sources_checked?.join(', ') || 'Reddit, Instagram analysis, TikTok analysis'}
                  </p>
                </div>
              ) : (
                <p className="text-steel-500">Click to see what people are saying about {cityName} on social media.</p>
              )}
            </div>
          )}

          {showAI && (
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 mb-8 border border-steel-100">
              <h2 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
                <span>🤖</span>
                <span>AI Recommendations for {city}</span>
              </h2>
              {aiLoading ? (
                <div className="flex items-center gap-2 text-steel-700">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-steel-600"></div>
                  <span>Generating personalized suggestions...</span>
                </div>
              ) : aiSuggestions ? (
                <div className="prose prose-purple max-w-none">
                  <p className="text-steel-700 whitespace-pre-wrap">{aiSuggestions.content}</p>
                </div>
              ) : (
                <p className="text-steel-500">Click to generate AI suggestions for your trip.</p>
              )}
            </div>
          )}

          <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-6">
            {isLoading ? 'Searching...' : `Activities in ${city}`}
          </h2>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
              Error loading activities. Please try again.
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse">
                  <div className="h-48 bg-steel-200 rounded-t-xl"></div>
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-steel-200 rounded w-3/4"></div>
                    <div className="h-3 bg-steel-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities?.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          )}

          {!isLoading && activities?.length === 0 && (
            <div className="text-center py-12 text-steel-500">
              No activities found for {city}. Try a different search.
            </div>
          )}
        </>
      )}

      {!city && (
        <div className="text-center py-12 text-steel-500">
          Enter a city to discover activities and attractions.
        </div>
      )}
    </div>
  )
}
