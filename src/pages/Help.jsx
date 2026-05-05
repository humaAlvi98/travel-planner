import { useState } from 'react'
import { Link } from 'react-router-dom'

const categories = [
  {
    id: 'getting-started',
    icon: '🚀',
    title: 'Getting Started',
    description: 'New to VoyagePilot? Start here.',
    articles: [
      { title: 'How to create your first trip', slug: 'create-first-trip' },
      { title: 'Understanding vibes and preferences', slug: 'vibes-explained' },
      { title: 'Inviting collaborators to your trip', slug: 'invite-collaborators' },
      { title: 'Using the suggestion board', slug: 'suggestion-board' },
    ],
  },
  {
    id: 'trip-planning',
    icon: '🗺️',
    title: 'Trip Planning',
    description: 'Get the most out of your itinerary.',
    articles: [
      { title: 'Adding activities to your itinerary', slug: 'add-activities' },
      { title: 'Customizing your daily schedule', slug: 'customize-schedule' },
      { title: 'Using the map view', slug: 'map-view' },
      { title: 'Setting budgets and tracking expenses', slug: 'budget-tracking' },
    ],
  },
  {
    id: 'collaboration',
    icon: '👥',
    title: 'Collaboration',
    description: 'Plan trips together with friends.',
    articles: [
      { title: 'How voting works', slug: 'voting-system' },
      { title: 'Assigning tasks to collaborators', slug: 'task-assignment' },
      { title: 'Managing permissions and roles', slug: 'permissions' },
      { title: 'Sharing your trip publicly', slug: 'public-sharing' },
    ],
  },
  {
    id: 'account',
    icon: '👤',
    title: 'Account & Settings',
    description: 'Manage your profile and preferences.',
    articles: [
      { title: 'Updating your profile', slug: 'update-profile' },
      { title: 'Changing your password', slug: 'change-password' },
      { title: 'Notification preferences', slug: 'notifications' },
      { title: 'Deleting your account', slug: 'delete-account' },
    ],
  },
  {
    id: 'contributing',
    icon: '✍️',
    title: 'Contributing',
    description: 'Share your local knowledge.',
    articles: [
      { title: 'How to add a new activity', slug: 'add-activity' },
      { title: 'Writing helpful tips', slug: 'writing-tips' },
      { title: 'Becoming a verified local', slug: 'verified-local' },
      { title: 'Community guidelines', slug: 'guidelines' },
    ],
  },
  {
    id: 'troubleshooting',
    icon: '🔧',
    title: 'Troubleshooting',
    description: 'Fix common issues.',
    articles: [
      { title: 'Trip not saving changes', slug: 'saving-issues' },
      { title: 'Can\'t invite collaborators', slug: 'invite-issues' },
      { title: 'Map not loading', slug: 'map-issues' },
      { title: 'Export not working', slug: 'export-issues' },
    ],
  },
]

const popularArticles = [
  { title: 'How to create your first trip', category: 'Getting Started', slug: 'create-first-trip' },
  { title: 'Inviting collaborators to your trip', category: 'Getting Started', slug: 'invite-collaborators' },
  { title: 'Understanding vibes and preferences', category: 'Getting Started', slug: 'vibes-explained' },
  { title: 'How voting works', category: 'Collaboration', slug: 'voting-system' },
  { title: 'Using the suggestion board', category: 'Getting Started', slug: 'suggestion-board' },
]

export default function Help() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategory, setExpandedCategory] = useState(null)

  const filteredCategories = searchQuery
    ? categories.map(cat => ({
        ...cat,
        articles: cat.articles.filter(article =>
          article.title.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      })).filter(cat => cat.articles.length > 0)
    : categories

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Hero */}
      <div className="text-center py-12">
        <h1 className="font-display text-4xl font-semibold text-midnight-900 mb-4">How can we help?</h1>
        <p className="text-steel-600 mb-8">Search our help center or browse topics below</p>

        {/* Search */}
        <div className="max-w-xl mx-auto relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for help..."
            className="w-full px-5 py-4 pl-12 bg-white border border-steel-200 rounded-xl text-lg focus:ring-2 focus:ring-sapphire-500 focus:border-transparent"
          />
          <svg className="w-6 h-6 text-steel-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Popular Articles */}
      {!searchQuery && (
        <section className="mb-12">
          <h2 className="text-lg font-semibold text-midnight-900 mb-4">Popular Articles</h2>
          <div className="bg-white rounded-xl border border-steel-200 divide-y divide-steel-100">
            {popularArticles.map((article) => (
              <Link
                key={article.slug}
                to={`/help/${article.slug}`}
                className="flex items-center justify-between p-4 hover:bg-pearl-100 transition-colors"
              >
                <div>
                  <span className="font-medium text-midnight-900">{article.title}</span>
                  <span className="text-steel-400 text-sm ml-2">in {article.category}</span>
                </div>
                <svg className="w-5 h-5 text-steel-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="mb-12">
        <h2 className="text-lg font-semibold text-midnight-900 mb-4">
          {searchQuery ? 'Search Results' : 'Browse by Topic'}
        </h2>

        {filteredCategories.length === 0 ? (
          <div className="text-center py-12 bg-pearl-100 rounded-xl">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-steel-600">No articles found for "{searchQuery}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-sapphire-600 hover:text-sapphire-700 mt-2"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="bg-white rounded-xl border border-steel-200 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedCategory(
                    expandedCategory === category.id ? null : category.id
                  )}
                  className="w-full p-5 text-left flex items-start gap-4 hover:bg-pearl-100 transition-colors"
                >
                  <span className="text-3xl">{category.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-midnight-900">{category.title}</h3>
                    <p className="text-sm text-steel-500">{category.description}</p>
                    <p className="text-xs text-sapphire-600 mt-1">{category.articles.length} articles</p>
                  </div>
                  <svg
                    className={`w-5 h-5 text-steel-400 transition-transform ${
                      expandedCategory === category.id ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {(expandedCategory === category.id || searchQuery) && (
                  <div className="border-t border-steel-100 divide-y divide-steel-50">
                    {category.articles.map((article) => (
                      <Link
                        key={article.slug}
                        to={`/help/${article.slug}`}
                        className="block px-5 py-3 pl-16 hover:bg-pearl-100 text-steel-700 hover:text-sapphire-600 transition-colors"
                      >
                        {article.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact Support */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-white">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl font-bold mb-3">Still need help?</h2>
            <p className="text-steel-400 mb-6">
              Our support team is available Monday-Friday, 9am-6pm PST.
              We typically respond within a few hours.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="px-5 py-2.5 bg-sapphire-500 text-white rounded-xl font-medium hover:bg-sapphire-600 transition-colors"
              >
                Contact Support
              </Link>
              <a
                href="mailto:support@voyagepilot.app"
                className="px-5 py-2.5 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors"
              >
                Email Us
              </a>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-1 bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">💬</div>
              <div className="font-medium">Live Chat</div>
              <div className="text-sm text-steel-400">Coming Soon</div>
            </div>
            <div className="flex-1 bg-white/10 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">📧</div>
              <div className="font-medium">Email</div>
              <div className="text-sm text-steel-400">24-48 hours</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
