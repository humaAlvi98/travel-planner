import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { localInsightsService } from '../services/api'

const CATEGORY_INFO = {
  neighborhood: { label: 'Neighborhoods', icon: '(hood)', color: 'bg-steel-100 text-sapphire-600' },
  food_drink: { label: 'Food & Drink', icon: '(food)', color: 'bg-sapphire-100 text-sapphire-700' },
  hidden_gems: { label: 'Hidden Gems', icon: '(gem)', color: 'bg-steel-100 text-purple-700' },
  best_times: { label: 'Best Times', icon: '(time)', color: 'bg-green-100 text-green-700' },
  warnings: { label: 'Safety Tips', icon: '(!)', color: 'bg-red-100 text-red-700' },
  transportation: { label: 'Getting Around', icon: '(train)', color: 'bg-cyan-100 text-cyan-700' },
  budget_tips: { label: 'Budget Tips', icon: '($)', color: 'bg-emerald-100 text-emerald-700' },
  culture: { label: 'Culture', icon: '(art)', color: 'bg-pink-100 text-pink-700' },
  photography: { label: 'Photo Spots', icon: '(cam)', color: 'bg-indigo-100 text-indigo-700' },
  seasonal: { label: 'Seasonal', icon: '(season)', color: 'bg-rose-100 text-rose-700' },
}

export default function Profile() {
  const { userId } = useParams()
  const { user } = useAuth()
  const [activeFilter, setActiveFilter] = useState('all')
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(false)

  const isOwnProfile = userId === 'me' || (user && userId === user.id)

  const profileUser = isOwnProfile && user ? {
    id: user.id || 'me',
    name: user.name,
    email: user.email,
    location: user.settings?.profile?.location || '',
    joinedDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '',
    bio: user.settings?.profile?.bio || '',
    type: 'Traveler',
    travelStyle: user.settings?.profile?.travelStyle || '',
  } : null

  useEffect(() => {
    if (isOwnProfile) {
      loadUserTips()
    }
  }, [isOwnProfile])

  const loadUserTips = async () => {
    setLoading(true)
    try {
      // There's no per-user tips endpoint, so we show empty for now.
      // Tips would come from the local insights the user has submitted.
      setTips([])
    } catch {
      setTips([])
    } finally {
      setLoading(false)
    }
  }

  if (!isOwnProfile && !profileUser) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <div className="w-20 h-20 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-semibold text-midnight-900 mb-2">Profile not found</h1>
        <p className="text-steel-500 mb-6">This profile doesn't exist or has been removed.</p>
        <Link
          to="/contribute"
          className="inline-flex items-center gap-2 px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
        >
          Back to Contribute
        </Link>
      </div>
    )
  }

  if (!profileUser) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <div className="w-20 h-20 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-semibold text-midnight-900 mb-2">Profile not found</h1>
        <p className="text-steel-500 mb-6">This profile doesn't exist or has been removed.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  const categories = [...new Set(tips.map(t => t.category))]

  const filteredTips = activeFilter === 'all'
    ? tips
    : tips.filter(t => t.category === activeFilter)

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-24" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-lg">
              {profileUser.name.charAt(0)}
            </div>
            <div className="flex-1 sm:pb-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-2xl font-semibold text-midnight-900">{profileUser.name}</h1>
                  <span className="px-2 py-0.5 bg-steel-100 text-sapphire-600 text-xs font-medium rounded-full">
                    {profileUser.type}
                  </span>
                </div>
                {isOwnProfile && (
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-steel-600 hover:bg-steel-100 rounded-lg font-medium transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit Profile
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-3 text-steel-500 text-sm mt-1">
                {profileUser.location && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {profileUser.location}
                  </span>
                )}
                {profileUser.joinedDate && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Joined {profileUser.joinedDate}
                  </span>
                )}
              </div>
            </div>
          </div>

          {profileUser.bio && (
            <p className="text-steel-600 mt-4">{profileUser.bio}</p>
          )}

          {/* Stats */}
          <div className="flex gap-6 mt-6 pt-6 border-t border-steel-100">
            <div className="text-center">
              <div className="font-display text-2xl font-semibold text-midnight-900">{tips.length}</div>
              <div className="text-sm text-steel-500">Tips Shared</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-steel-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-midnight-900">Tips & Insights</h2>
            <span className="text-sm text-steel-500">{tips.length} total</span>
          </div>

          {categories.length > 0 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeFilter === 'all'
                    ? 'bg-midnight-900 text-pearl-100'
                    : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    activeFilter === cat
                      ? 'bg-midnight-900 text-pearl-100'
                      : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                  }`}
                >
                  {CATEGORY_INFO[cat]?.icon} {CATEGORY_INFO[cat]?.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tips List */}
        <div className="divide-y divide-steel-100">
          {filteredTips.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              {isOwnProfile ? (
                <>
                  <h3 className="text-lg font-semibold text-midnight-900 mb-2">No tips shared yet</h3>
                  <p className="text-steel-500 mb-4">Share your local knowledge and help fellow travelers discover hidden gems.</p>
                  <Link
                    to="/contribute"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
                  >
                    Share Your First Tip
                  </Link>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold text-midnight-900 mb-2">No tips yet</h3>
                  <p className="text-steel-500">This traveler hasn't shared any tips yet.</p>
                </>
              )}
            </div>
          )}
          {filteredTips.map((tip) => (
            <div key={tip._id || tip.id} className="p-6 hover:bg-pearl-100 transition-colors">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0 ${CATEGORY_INFO[tip.category]?.color || 'bg-steel-100'}`}>
                  {CATEGORY_INFO[tip.category]?.icon || '(tip)'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-midnight-900">{tip.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-steel-500">{tip.city || tip.destination}</span>
                        <span className="text-steel-300">-</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_INFO[tip.category]?.color || 'bg-steel-100 text-steel-600'}`}>
                          {CATEGORY_INFO[tip.category]?.label}
                        </span>
                      </div>
                    </div>
                    {tip.helpful > 0 && (
                      <div className="flex items-center gap-1 text-steel-400 text-sm flex-shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                        </svg>
                        {tip.helpful}
                      </div>
                    )}
                  </div>
                  <p className="text-steel-600 mt-2 text-sm leading-relaxed">{tip.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Link */}
      <div className="mt-6 text-center">
        {isOwnProfile ? (
          <Link
            to="/settings"
            className="text-steel-700 hover:text-sapphire-600 font-medium"
          >
            Edit your profile settings
          </Link>
        ) : (
          <Link
            to="/contribute"
            className="text-steel-700 hover:text-sapphire-600 font-medium"
          >
            Want to share your own tips?
          </Link>
        )}
      </div>
    </div>
  )
}
