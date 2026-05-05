import { Link } from 'react-router-dom'

// Base empty state component
export default function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
  actionTo,
  onAction,
  className = '',
}) {
  return (
    <div className={`text-center py-12 px-4 ${className}`}>
      {icon && (
        <div className="mb-4 text-6xl">
          {icon}
        </div>
      )}
      <h3 className="font-display text-xl font-semibold text-midnight-900 mb-2">{title}</h3>
      {description && (
        <p className="text-steel-500 max-w-sm mx-auto mb-6">{description}</p>
      )}
      {(actionTo || onAction) && actionLabel && (
        actionTo ? (
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 px-6 py-3 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
          >
            {actionLabel}
          </Link>
        ) : (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 px-6 py-3 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
          >
            {actionLabel}
          </button>
        )
      )}
    </div>
  )
}

// No trips empty state
export function EmptyTrips({ onCreateTrip }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-24 h-24 mx-auto mb-6 bg-sapphire-50 rounded-full flex items-center justify-center">
        <svg className="w-12 h-12 text-sapphire-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="font-display text-2xl font-semibold text-midnight-900 mb-2">No trips yet</h3>
      <p className="text-steel-500 max-w-md mx-auto mb-8">
        Start planning your next adventure! Create a trip to organize activities,
        collaborate with friends, and make the most of your travels.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/explore"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Explore Destinations
        </Link>
        <button
          onClick={onCreateTrip}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Trip
        </button>
      </div>
    </div>
  )
}

// No search results empty state
export function EmptySearchResults({ query }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-24 h-24 mx-auto mb-6 bg-steel-100 rounded-full flex items-center justify-center">
        <svg className="w-12 h-12 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="font-display text-2xl font-semibold text-midnight-900 mb-2">No results found</h3>
      <p className="text-steel-500 max-w-md mx-auto mb-6">
        {query ? (
          <>We couldn't find any activities matching "<span className="font-medium">{query}</span>". Try a different search or explore our popular destinations.</>
        ) : (
          <>Try searching for a city or activity to discover amazing places.</>
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {['Paris', 'Tokyo', 'New York', 'Barcelona'].map((city) => (
          <Link
            key={city}
            to={`/search?city=${encodeURIComponent(city)}`}
            className="px-4 py-2 bg-steel-100 text-steel-700 rounded-full text-sm font-medium hover:bg-steel-200 transition-colors"
          >
            {city}
          </Link>
        ))}
      </div>
    </div>
  )
}

// No activities in day empty state
export function EmptyDay({ dayNumber, onAddActivity }) {
  return (
    <div className="text-center py-12 px-4 border-2 border-dashed border-steel-200 rounded-xl">
      <div className="text-4xl mb-3">📅</div>
      <h3 className="text-lg font-semibold text-midnight-900 mb-1">Day {dayNumber} is empty</h3>
      <p className="text-steel-500 text-sm mb-4">
        Add activities to make the most of this day
      </p>
      <button
        onClick={onAddActivity}
        className="inline-flex items-center gap-2 px-4 py-2 bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-sapphire-600 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Activity
      </button>
    </div>
  )
}

// No reviews empty state
export function EmptyReviews() {
  return (
    <div className="text-center py-8 px-4 bg-pearl-200 rounded-xl">
      <div className="text-3xl mb-2">💬</div>
      <h3 className="font-medium text-midnight-900 mb-1">No reviews yet</h3>
      <p className="text-steel-500 text-sm">
        Be the first to share your experience!
      </p>
    </div>
  )
}

// No collaborators empty state
export function EmptyCollaborators({ onInvite }) {
  return (
    <div className="text-center py-8 px-4">
      <div className="w-16 h-16 mx-auto mb-4 bg-sapphire-50 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-sapphire-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <h3 className="font-semibold text-midnight-900 mb-1">Plan together</h3>
      <p className="text-steel-500 text-sm mb-4 max-w-xs mx-auto">
        Invite friends and family to collaborate on this trip
      </p>
      <button
        onClick={onInvite}
        className="inline-flex items-center gap-2 px-4 py-2 bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-sapphire-600 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Invite People
      </button>
    </div>
  )
}

// Error state
export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="font-display text-xl font-semibold text-midnight-900 mb-2">{title}</h3>
      {message && (
        <p className="text-steel-500 max-w-sm mx-auto mb-6">{message}</p>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-6 py-3 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Try Again
        </button>
      )}
    </div>
  )
}

// Offline state
export function OfflineState() {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-20 h-20 mx-auto mb-6 bg-steel-100 rounded-full flex items-center justify-center">
        <svg className="w-10 h-10 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
        </svg>
      </div>
      <h3 className="font-display text-xl font-semibold text-midnight-900 mb-2">You're offline</h3>
      <p className="text-steel-500 max-w-sm mx-auto">
        Check your internet connection and try again
      </p>
    </div>
  )
}
