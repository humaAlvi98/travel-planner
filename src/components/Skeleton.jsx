// Base skeleton with shimmer animation
function SkeletonBase({ className = '' }) {
  return (
    <div
      className={`bg-steel-200 animate-pulse rounded ${className}`}
    />
  )
}

// Text line skeleton
export function SkeletonText({ lines = 1, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBase
          key={i}
          className={`h-4 ${i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  )
}

// Circle skeleton (for avatars)
export function SkeletonCircle({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  return <SkeletonBase className={`${sizes[size]} rounded-full ${className}`} />
}

// Card skeleton
export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-steel-200 overflow-hidden ${className}`}>
      <SkeletonBase className="h-48 rounded-none" />
      <div className="p-4 space-y-3">
        <SkeletonBase className="h-5 w-3/4" />
        <SkeletonBase className="h-4 w-1/2" />
        <div className="flex gap-2 pt-2">
          <SkeletonBase className="h-6 w-16 rounded-full" />
          <SkeletonBase className="h-6 w-12 rounded-full" />
        </div>
      </div>
    </div>
  )
}

// Activity card skeleton
export function SkeletonActivityCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-steel-200 overflow-hidden ${className}`}>
      <SkeletonBase className="h-40 rounded-none" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <SkeletonBase className="h-5 w-2/3" />
          <SkeletonBase className="h-6 w-12 rounded-full" />
        </div>
        <SkeletonBase className="h-4 w-full" />
        <div className="flex gap-2">
          <SkeletonBase className="h-5 w-20 rounded-full" />
          <SkeletonBase className="h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
  )
}

// Trip card skeleton
export function SkeletonTripCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-steel-200 p-5 ${className}`}>
      <div className="flex items-start gap-4">
        <SkeletonBase className="w-20 h-20 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonBase className="h-5 w-3/4" />
          <SkeletonBase className="h-4 w-1/2" />
          <div className="flex gap-2 pt-1">
            <SkeletonBase className="h-6 w-16 rounded-full" />
            <SkeletonBase className="h-6 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

// List item skeleton
export function SkeletonListItem({ className = '' }) {
  return (
    <div className={`flex items-center gap-4 p-4 ${className}`}>
      <SkeletonCircle size="md" />
      <div className="flex-1 space-y-2">
        <SkeletonBase className="h-4 w-1/3" />
        <SkeletonBase className="h-3 w-1/2" />
      </div>
      <SkeletonBase className="h-8 w-20 rounded-lg" />
    </div>
  )
}

// Table row skeleton
export function SkeletonTableRow({ columns = 4, className = '' }) {
  return (
    <div className={`flex items-center gap-4 p-4 border-b border-steel-100 ${className}`}>
      {Array.from({ length: columns }).map((_, i) => (
        <SkeletonBase
          key={i}
          className={`h-4 ${i === 0 ? 'w-1/4' : i === columns - 1 ? 'w-16' : 'flex-1'}`}
        />
      ))}
    </div>
  )
}

// Activity detail page skeleton
export function SkeletonActivityDetail() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Back link */}
      <SkeletonBase className="h-4 w-24 mb-4" />

      {/* Hero */}
      <SkeletonBase className="h-72 md:h-96 rounded-2xl mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Action bar */}
          <div className="bg-white rounded-xl border border-steel-200 p-4 flex items-center justify-between">
            <div className="flex gap-4">
              <SkeletonBase className="h-9 w-20 rounded-lg" />
              <SkeletonBase className="h-9 w-20 rounded-lg" />
            </div>
            <SkeletonBase className="h-10 w-32 rounded-lg" />
          </div>

          {/* About section */}
          <div className="bg-white rounded-xl border border-steel-200 p-6">
            <SkeletonBase className="h-6 w-24 mb-4" />
            <SkeletonText lines={4} />
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-xl border border-steel-200 p-6">
            <SkeletonBase className="h-6 w-32 mb-4" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3">
                  <SkeletonCircle size="md" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBase className="h-4 w-1/4" />
                    <SkeletonText lines={2} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-steel-200 p-6 space-y-4">
            <SkeletonBase className="h-5 w-24 mb-4" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <SkeletonBase className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-1">
                  <SkeletonBase className="h-3 w-24" />
                  <SkeletonBase className="h-4 w-32" />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-steel-200 p-6">
            <SkeletonBase className="h-5 w-20 mb-4" />
            <SkeletonBase className="h-40 rounded-lg mb-3" />
            <SkeletonBase className="h-4 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Search results grid skeleton
export function SkeletonSearchGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonActivityCard key={i} />
      ))}
    </div>
  )
}

// Trips list skeleton
export function SkeletonTripsList({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonTripCard key={i} />
      ))}
    </div>
  )
}

export default SkeletonBase
