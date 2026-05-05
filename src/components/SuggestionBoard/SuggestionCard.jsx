import { useState } from 'react'

const categoryIcons = {
  restaurants: '🍜',
  food: '🍜',
  attractions: '🏛️',
  'must-see': '⭐',
  shopping: '🛍️',
  nightlife: '🌙',
  nature: '🌿',
  culture: '🎭',
  default: '📍'
}

const categoryColors = {
  restaurants: 'bg-sapphire-100 text-sapphire-700',
  food: 'bg-sapphire-100 text-sapphire-700',
  attractions: 'bg-steel-100 text-sapphire-600',
  'must-see': 'bg-yellow-100 text-yellow-700',
  shopping: 'bg-pink-100 text-pink-700',
  nightlife: 'bg-steel-100 text-purple-700',
  nature: 'bg-green-100 text-green-700',
  culture: 'bg-indigo-100 text-indigo-700',
  default: 'bg-steel-100 text-steel-700'
}

export default function SuggestionCard({
  suggestion,
  currentUserId,
  onHeart,
  onComment,
  onAddToItinerary,
  onDelete,
  isOwner
}) {
  const [isHearted, setIsHearted] = useState(suggestion.hearts?.includes(currentUserId))
  const [heartCount, setHeartCount] = useState(suggestion.heartCount || 0)
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [isAnimating, setIsAnimating] = useState(false)

  const handleHeart = () => {
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 300)

    if (isHearted) {
      setHeartCount(prev => prev - 1)
    } else {
      setHeartCount(prev => prev + 1)
    }
    setIsHearted(!isHearted)
    onHeart?.(suggestion.id, !isHearted)
  }

  const handleAddComment = (e) => {
    e.preventDefault()
    if (newComment.trim()) {
      onComment?.(suggestion.id, newComment.trim())
      setNewComment('')
    }
  }

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const icon = categoryIcons[suggestion.category?.toLowerCase()] || categoryIcons.default
  const colorClass = categoryColors[suggestion.category?.toLowerCase()] || categoryColors.default

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-steel-100 overflow-hidden hover:shadow-lg transition-all duration-300 group">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-steel-100">
        <img
          src={suggestion.image || '/placeholder-activity.svg'}
          alt={suggestion.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = '/placeholder-activity.svg'
          }}
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Quick actions on hover */}
        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {(isOwner || suggestion.suggestedBy?.userId === currentUserId) && (
            <button
              onClick={() => onDelete?.(suggestion.id)}
              className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-steel-600 hover:text-red-500 hover:bg-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>

        {/* Add to Itinerary button on hover */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onAddToItinerary?.(suggestion)}
            className="w-full py-2 bg-midnight-900 text-pearl-100 text-sm font-medium rounded-xl hover:bg-midnight-700 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add to Itinerary
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title & Category */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-midnight-900 leading-tight">{suggestion.name}</h3>
          <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 flex-shrink-0 ${colorClass}`}>
            <span>{icon}</span>
            <span className="capitalize">{suggestion.category}</span>
          </span>
        </div>

        {/* Note */}
        {suggestion.note && (
          <p className="text-sm text-steel-600 mb-3 line-clamp-2">&ldquo;{suggestion.note}&rdquo;</p>
        )}

        {/* Actions Row */}
        <div className="flex items-center justify-between pt-3 border-t border-steel-100">
          <div className="flex items-center gap-3">
            {/* Heart Button */}
            <button
              onClick={handleHeart}
              className={`flex items-center gap-1.5 transition-all ${
                isHearted ? 'text-red-500' : 'text-steel-400 hover:text-red-400'
              }`}
            >
              <svg
                className={`w-5 h-5 transition-transform ${isAnimating ? 'scale-125' : ''}`}
                fill={isHearted ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span className="text-sm font-medium">{heartCount}</span>
            </button>

            {/* Comments Button */}
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 text-steel-400 hover:text-steel-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-sm font-medium">{suggestion.comments?.length || 0}</span>
            </button>
          </div>

          {/* Suggested By */}
          {suggestion.suggestedBy && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-steel-600 flex items-center justify-center text-[10px] font-medium text-white">
                {getInitials(suggestion.suggestedBy.name)}
              </div>
              <span className="text-xs text-steel-500">{suggestion.suggestedBy.name.split(' ')[0]}</span>
            </div>
          )}
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-3 pt-3 border-t border-steel-100">
            {suggestion.comments?.length > 0 ? (
              <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                {suggestion.comments.map((comment) => (
                  <div key={comment.id} className="bg-pearl-100 rounded-lg p-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-midnight-900">{comment.userName}</span>
                      <span className="text-xs text-steel-400">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-steel-600">{comment.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-steel-400 mb-3">No comments yet</p>
            )}

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="px-3 py-1.5 bg-midnight-900 text-pearl-100 text-xs rounded-lg hover:bg-midnight-700 disabled:opacity-50"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
