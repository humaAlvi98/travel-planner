import { Link } from 'react-router-dom'

export default function Blog() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Hero */}
      <div className="text-center py-12 mb-8">
        <h1 className="font-display text-5xl font-semibold text-midnight-900 mb-4">The VoyagePilot Blog</h1>
        <p className="text-xl text-steel-600 max-w-2xl mx-auto">
          Stories, tips, and inspiration from travelers around the world
        </p>
      </div>

      {/* Empty State */}
      <div className="bg-white rounded-2xl border border-steel-200 p-16 text-center mb-16">
        <div className="w-20 h-20 bg-sapphire-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-sapphire-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-3">Blog coming soon</h2>
        <p className="text-steel-600 max-w-md mx-auto mb-6">
          We're working on travel guides, destination tips, and planning advice. Check back soon for our first posts.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-6 py-3 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors"
        >
          Explore Destinations
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {/* Newsletter CTA */}
      <section className="bg-midnight-900 rounded-2xl p-8 md:p-12 text-center mb-16">
        <h2 className="text-2xl font-bold text-white mb-2">Get notified when we publish</h2>
        <p className="text-steel-400 mb-6 max-w-md mx-auto">
          Subscribe to be the first to know when new travel guides and tips are published.
        </p>
        <form className="flex gap-2 max-w-sm mx-auto" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="you@example.com"
            className="flex-1 px-4 py-3 bg-midnight-800 border border-steel-700 rounded-lg text-white placeholder-steel-500 focus:ring-2 focus:ring-sapphire-500 focus:border-transparent focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-3 bg-sapphire-500 text-white rounded-lg font-medium hover:bg-sapphire-600 transition-colors"
          >
            Subscribe
          </button>
        </form>
        <p className="text-steel-500 text-xs mt-4">No spam. Unsubscribe anytime.</p>
      </section>
    </div>
  )
}
