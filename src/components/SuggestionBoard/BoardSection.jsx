const sectionConfig = {
  restaurants: {
    icon: '🍜',
    color: 'from-sapphire-400 to-red-400',
    bgColor: 'bg-sapphire-50',
    borderColor: 'border-orange-200'
  },
  'must-see': {
    icon: '⭐',
    color: 'from-yellow-400 to-sapphire-400',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  maybe: {
    icon: '🤔',
    color: 'from-blue-400 to-indigo-400',
    bgColor: 'bg-sapphire-50',
    borderColor: 'border-steel-200'
  },
  'if-time': {
    icon: '⏰',
    color: 'from-gray-400 to-gray-500',
    bgColor: 'bg-pearl-100',
    borderColor: 'border-steel-200'
  }
}

const sectionLabels = {
  restaurants: 'Restaurants',
  'must-see': 'Must-See',
  maybe: 'Maybe',
  'if-time': 'If We Have Time'
}

export default function BoardSection({ sectionId, children, count = 0, isCollapsed, onToggle }) {
  const config = sectionConfig[sectionId] || sectionConfig.maybe
  const label = sectionLabels[sectionId] || sectionId

  return (
    <div className={`rounded-2xl border ${config.borderColor} overflow-hidden`}>
      {/* Section Header */}
      <button
        onClick={() => onToggle?.(sectionId)}
        className={`w-full ${config.bgColor} px-4 py-3 flex items-center justify-between hover:opacity-90 transition-opacity`}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{config.icon}</span>
          <h3 className="font-semibold text-midnight-800">{label}</h3>
          <span className="text-sm text-steel-500 bg-white/60 px-2 py-0.5 rounded-full">
            {count}
          </span>
        </div>
        <svg
          className={`w-5 h-5 text-steel-500 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Section Content */}
      {!isCollapsed && (
        <div className="p-4 bg-white">
          {count === 0 ? (
            <div className="text-center py-8 text-steel-400">
              <p className="text-sm">No suggestions in this section yet</p>
              <p className="text-xs mt-1">Pin ideas here to organize your trip!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {children}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
