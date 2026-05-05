import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { activityService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import RatingBadge from '../components/RatingBadge'
import SourceBadge from '../components/SourceBadge'
import AddToTripModal from '../components/AddToTripModal/AddToTripModal'
import { useState } from 'react'

const CATEGORY_ICONS = {
  Attractions: '🏛️',
  Food: '🍽️',
  Culture: '🎭',
  Outdoors: '🌲',
  Nightlife: '🌙',
  Shopping: '🛍️',
  Relaxation: '🧘',
  Travel: '🚂',
}

const CATEGORY_COLORS = {
  Attractions: 'bg-sapphire-100 text-sapphire-700',
  Food: 'bg-sapphire-100 text-sapphire-800',
  Culture: 'bg-steel-100 text-midnight-700',
  Outdoors: 'bg-green-100 text-green-800',
  Nightlife: 'bg-midnight-100 text-midnight-700',
  Shopping: 'bg-pearl-300 text-steel-700',
  Relaxation: 'bg-sapphire-50 text-sapphire-700',
  Travel: 'bg-steel-100 text-sapphire-800',
}

export default function ActivityDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const [showAddToTripModal, setShowAddToTripModal] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const { data: activity, isLoading, error } = useQuery({
    queryKey: ['activity', id],
    queryFn: () => activityService.getById(id),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-steel-600"></div>
      </div>
    )
  }

  if (error || !activity) {
    return (
      <div className="text-center py-12">
        <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-4">Activity not found</h2>
        <Link to="/search" className="text-steel-700 hover:underline">
          Go back to search
        </Link>
      </div>
    )
  }

  const categoryIcon = CATEGORY_ICONS[activity.category] || '📍'
  const categoryColor = CATEGORY_COLORS[activity.category] || 'bg-steel-100 text-midnight-800'
  const reviewsToShow = showAllReviews ? activity.reviews : activity.reviews?.slice(0, 3)

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Back Link */}
      <Link to="/search" className="text-steel-700 hover:underline mb-4 inline-flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to search
      </Link>

      {/* Hero Section */}
      <div className="relative rounded-2xl overflow-hidden mb-6">
        <div className="h-72 md:h-96">
          <img
            src={activity.image || '/placeholder-activity.jpg'}
            alt={activity.name}
            className="w-full h-full object-cover"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${categoryColor}`}>
                  {categoryIcon} {activity.category}
                </span>
                {activity.priceLevel && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-white/20 text-white backdrop-blur-sm">
                    {'$'.repeat(activity.priceLevel)}
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{activity.name}</h1>
              <p className="text-white/90 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {activity.address || activity.city}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <RatingBadge rating={activity.rating} />
              <div className="flex gap-1">
                {activity.sources?.map((source) => (
                  <SourceBadge key={source} source={source} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Action Bar */}
          <div className="bg-white rounded-xl border border-steel-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setIsSaved(!isSaved)
                  if (!isSaved) {
                    toast.success(`Saved "${activity.name}" to your favorites`)
                  } else {
                    toast.info('Removed from favorites')
                  }
                }}
                className={`flex items-center gap-2 transition-colors ${isSaved ? 'text-red-500' : 'text-steel-600 hover:text-red-500'}`}
              >
                <svg className="w-5 h-5" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  toast.success('Link copied to clipboard!')
                }}
                className="flex items-center gap-2 text-steel-600 hover:text-steel-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share
              </button>
            </div>
            {user && (
              <button
                onClick={() => setShowAddToTripModal(true)}
                className="px-5 py-2.5 rounded-lg font-medium transition-colors bg-midnight-900 text-pearl-100 hover:bg-midnight-800 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add to Trip
              </button>
            )}
          </div>

          {/* About Section */}
          {activity.description && (
            <div className="bg-white rounded-xl border border-steel-200 p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="text-2xl">📖</span>
                About
              </h2>
              <p className="text-steel-700 leading-relaxed">
                {activity.description}
              </p>
            </div>
          )}

          {/* Highlights Section */}
          {activity.highlights && activity.highlights.length > 0 && (
            <div className="bg-white rounded-xl border border-steel-200 p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="text-2xl">✨</span>
                Highlights
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activity.highlights.map((highlight, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-pearl-100 rounded-lg">
                    <span className="text-green-500 mt-0.5">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-steel-700">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          {activity.reviews && activity.reviews.length > 0 && (
            <div className="bg-white rounded-xl border border-steel-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <span className="text-2xl">💬</span>
                  Reviews
                  <span className="text-sm font-normal text-steel-500">
                    ({activity.reviews.length})
                  </span>
                </h2>
                {activity.rating && (
                  <div className="flex items-center gap-2">
                    <span className="font-display text-2xl font-semibold text-midnight-900">{activity.rating}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-5 h-5 ${star <= Math.round(activity.rating) ? 'text-yellow-400' : 'text-steel-300'}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {reviewsToShow?.map((review, i) => (
                  <div key={i} className="border-b border-steel-100 last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-steel-100 flex items-center justify-center text-steel-600 font-medium">
                          {review.author?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <span className="font-medium text-midnight-900">{review.author}</span>
                          {review.date && (
                            <p className="text-xs text-steel-500">{review.date}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="font-medium text-steel-700">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-steel-600 leading-relaxed">{review.text}</p>
                  </div>
                ))}
              </div>

              {activity.reviews.length > 3 && (
                <button
                  onClick={() => setShowAllReviews(!showAllReviews)}
                  className="mt-4 w-full py-2 text-steel-700 hover:text-midnight-800 font-medium text-center"
                >
                  {showAllReviews ? 'Show less' : `Show all ${activity.reviews.length} reviews`}
                </button>
              )}
            </div>
          )}

          {/* Social Media Section */}
          {activity.socialMentions && activity.socialMentions.length > 0 && (
            <div className="bg-white rounded-xl border border-steel-200 p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="text-2xl">📱</span>
                Social Media Buzz
              </h2>
              <div className="space-y-4">
                {activity.socialMentions.map((mention, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-steel-100">
                    <SourceBadge source={mention.source} />
                    <div>
                      <p className="text-steel-700">{mention.content}</p>
                      <p className="text-sm text-steel-400 mt-2">{mention.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Quick Info Card */}
          <div className="bg-white rounded-xl border border-steel-200 p-6">
            <h3 className="font-semibold text-midnight-900 mb-4">Quick Info</h3>
            <div className="space-y-4">
              {activity.duration && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sapphire-50 flex items-center justify-center">
                    <svg className="w-5 h-5 text-steel-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-steel-500">Suggested Duration</p>
                    <p className="font-medium text-midnight-900">{activity.duration}</p>
                  </div>
                </div>
              )}

              {activity.bestTimeToVisit && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sapphire-50 flex items-center justify-center">
                    <svg className="w-5 h-5 text-steel-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-steel-500">Best Time to Visit</p>
                    <p className="font-medium text-midnight-900">{activity.bestTimeToVisit}</p>
                  </div>
                </div>
              )}

              {activity.openingHours && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-steel-500">Hours</p>
                    <p className="font-medium text-midnight-900">{activity.openingHours}</p>
                  </div>
                </div>
              )}

              {activity.priceRange && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-steel-500">Price Range</p>
                    <p className="font-medium text-midnight-900">{activity.priceRange}</p>
                  </div>
                </div>
              )}

              {/* Default info if none of the above are available */}
              {!activity.duration && !activity.bestTimeToVisit && !activity.openingHours && !activity.priceRange && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-sapphire-50 flex items-center justify-center">
                      <svg className="w-5 h-5 text-steel-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-steel-500">Suggested Duration</p>
                      <p className="font-medium text-midnight-900">1-2 hours</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-sapphire-50 flex items-center justify-center">
                      <svg className="w-5 h-5 text-steel-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm text-steel-500">Best Time to Visit</p>
                      <p className="font-medium text-midnight-900">Morning or Late Afternoon</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Tips Card */}
          <div className="bg-pearl-200 rounded-xl border border-steel-200 p-6">
            <h3 className="font-semibold text-midnight-900 mb-4 flex items-center gap-2">
              <span>💡</span> Tips
            </h3>
            <ul className="space-y-3">
              {activity.tips?.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-steel-700">
                  <span className="text-steel-700 mt-0.5">•</span>
                  {tip}
                </li>
              )) || (
                <>
                  <li className="flex items-start gap-2 text-sm text-steel-700">
                    <span className="text-steel-700 mt-0.5">•</span>
                    Arrive early to avoid crowds
                  </li>
                  <li className="flex items-start gap-2 text-sm text-steel-700">
                    <span className="text-steel-700 mt-0.5">•</span>
                    Bring comfortable walking shoes
                  </li>
                  <li className="flex items-start gap-2 text-sm text-steel-700">
                    <span className="text-steel-700 mt-0.5">•</span>
                    Check weather conditions before visiting
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact Card */}
          {(activity.phone || activity.website || activity.email) && (
            <div className="bg-white rounded-xl border border-steel-200 p-6">
              <h3 className="font-semibold text-midnight-900 mb-4">Contact</h3>
              <div className="space-y-3">
                {activity.phone && (
                  <a href={`tel:${activity.phone}`} className="flex items-center gap-3 text-steel-600 hover:text-steel-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    {activity.phone}
                  </a>
                )}
                {activity.website && (
                  <a href={activity.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-steel-600 hover:text-steel-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                    Visit Website
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Location Card */}
          <div className="bg-white rounded-xl border border-steel-200 p-6">
            <h3 className="font-semibold text-midnight-900 mb-4">Location</h3>
            <div className="aspect-video bg-steel-100 rounded-lg mb-3 flex items-center justify-center text-steel-400">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-sm">Map Preview</p>
              </div>
            </div>
            <p className="text-sm text-steel-600">{activity.address || activity.city}</p>
            <button className="mt-3 w-full py-2 text-steel-700 hover:bg-steel-700 rounded-lg font-medium text-sm transition-colors">
              Get Directions
            </button>
          </div>
        </div>
      </div>

      {/* Add to Trip Modal */}
      <AddToTripModal
        isOpen={showAddToTripModal}
        onClose={() => setShowAddToTripModal(false)}
        activity={activity}
      />
    </div>
  )
}
