import SearchBar from '../components/SearchBar'
import { Link } from 'react-router-dom'

const DESTINATIONS = [
  {
    city: 'Paris',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80',
    tagline: 'City of Lights'
  },
  {
    city: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80',
    tagline: 'Where tradition meets future'
  },
  {
    city: 'New York',
    country: 'USA',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80',
    tagline: 'The city that never sleeps'
  },
  {
    city: 'Barcelona',
    country: 'Spain',
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80',
    tagline: 'Art, beaches & Gaudí'
  },
  {
    city: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80',
    tagline: 'Island of the Gods'
  },
  {
    city: 'Rome',
    country: 'Italy',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80',
    tagline: 'Eternal City'
  },
]

export default function Home() {

  const contentClass = 'max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12'
  return (
    <div>
      {/* Hero */}
      <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden min-h-[70vh] flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        </div>
        <div className={`relative ${contentClass} py-12 md:py-16 w-full`}>
          <div className="text-center">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold text-white mb-4 leading-tight tracking-tight">
              Where do you want to go?
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-xl mx-auto mb-6 font-medium">
              Curated trips, AI-powered recommendations, and local insights.
            </p>
            <div className="max-w-2xl mx-auto mb-6">
              <SearchBar />
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="text-white/60 text-sm mr-1 tracking-wide uppercase">Try</span>
              {['Paris', 'Tokyo', 'New York', 'Barcelona', 'Bali'].map((city) => (
                <a
                  key={city}
                  href={`/search?city=${encodeURIComponent(city)}`}
                  className="px-4 py-2 rounded-full text-white/90 text-sm font-medium border border-white/30 hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                >
                  {city}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <section className={`${contentClass} py-12 md:py-16`}>
        <div className="grid md:grid-cols-3 gap-10 md:gap-12 text-center">
          {[
            {
              icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              ),
              title: 'Search',
              description: 'Find activities, restaurants, and hidden gems in any city'
            },
            {
              icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              ),
              title: 'Plan',
              description: 'Drag and drop to build your perfect day-by-day itinerary'
            },
            {
              icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              ),
              title: 'Share',
              description: 'Collaborate with friends and family on group trips'
            }
          ].map((item) => (
            <div key={item.title}>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-5 text-[var(--luxury-gold)]" style={{ backgroundColor: 'var(--luxury-gold-light)' }}>
                {item.icon}
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">{item.title}</h3>
              <p className="text-steel-600 text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-12 md:py-16" style={{ backgroundColor: 'var(--luxury-cream-dark)' }}>
        <div className={contentClass}>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[var(--luxury-charcoal)] mb-2">
                Popular Destinations
              </h2>
              <p className="text-steel-600">
                Curated cities loved by discerning travelers
              </p>
            </div>
            <Link
              to="/explore"
              className="hidden md:flex items-center gap-2 font-medium text-[var(--luxury-gold)] hover:text-[var(--luxury-charcoal)] transition-colors"
            >
              View all
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {DESTINATIONS.map((dest, idx) => (
              <Link
                key={dest.city}
                to={`/search?city=${encodeURIComponent(dest.city)}`}
                className={`group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 ${
                  idx === 0 ? 'md:col-span-2 md:row-span-2' : ''
                }`}
              >
                <div className={`${idx === 0 ? 'h-64 md:h-full min-h-[300px] md:min-h-[400px]' : 'h-48 md:h-56'}`}>
                  <img
                    src={dest.image}
                    alt={dest.city}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                  <p className="text-white/80 text-sm mb-1 tracking-wide">{dest.country}</p>
                  <h3 className={`font-display font-semibold text-white ${idx === 0 ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'}`}>
                    {dest.city}
                  </h3>
                  <p className="text-white/70 text-sm mt-1 hidden md:block">{dest.tagline}</p>
                </div>
                <div className="absolute top-4 right-4 w-10 h-10 border border-white/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center md:hidden">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium border-2 text-[var(--luxury-gold)] border-[var(--luxury-gold)] hover:bg-[var(--luxury-gold)] hover:text-white transition-all"
            >
              View all destinations
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={`${contentClass} py-12 md:py-16`}>
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[var(--luxury-charcoal)] mb-2">
            Why Travelers Choose Us
          </h2>
          <p className="text-steel-600 max-w-2xl mx-auto">
            Everything you need to plan the perfect trip, in one place
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Multi-Source Data', description: 'We aggregate from Google, Foursquare, Yelp, and local sources so you get the full picture.', path: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0h.5a2.5 2.5 0 0010-4V3.935M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
            { title: 'Social & Local Insights', description: 'See what\'s trending before the crowds—TikTok, Instagram, Reddit, and local tips.', path: 'M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z' },
            { title: 'AI-Powered Planning', description: 'Personalized itineraries based on your preferences, pace, and travel style.', path: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
            { title: 'Smart Scheduling', description: 'Drag-and-drop scheduler with time slots and optimized routes between activities.', path: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
            { title: 'Collaborative Planning', description: 'Invite friends and family to plan together. Vote on activities and share ideas in real time.', path: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
            { title: 'Export Anywhere', description: 'Download to Google Calendar, print a PDF, or share a link with anyone.', path: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white rounded-2xl p-6 border border-steel-200 hover:border-sapphire-200 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-5 text-[var(--luxury-gold)] group-hover:scale-105 transition-transform" style={{ backgroundColor: 'var(--luxury-gold-light)' }}>
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={feature.path} />
                </svg>
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">{feature.title}</h3>
              <p className="text-steel-600 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={`${contentClass} py-12 md:py-16`}>
        <div
          className="p-10 md:p-16 text-center relative overflow-hidden rounded-sm"
          style={{ backgroundColor: 'var(--luxury-charcoal)' }}
        >
          {/* Subtle sapphire accent — top-left */}
          <div
            className="absolute top-0 left-0 w-80 h-80 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at top left, rgba(30,95,204,0.18) 0%, transparent 65%)',
            }}
          />
          <div className="relative">
            <span className="rule-sapphire mx-auto mb-6 block" />
            <h2 className="font-display text-3xl md:text-5xl font-normal text-white mb-4 tracking-tight">
              Where to next?
            </h2>
            <p className="text-sm md:text-base mb-10 max-w-lg mx-auto" style={{ color: 'var(--luxury-warm-gray)' }}>
              One place to plan. Curated recommendations. Trips that feel like you.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link
                to="/explore"
                className="btn-gold px-10 py-3.5 text-sm font-medium tracking-wide"
                style={{ borderRadius: '4px' }}
              >
                Explore destinations
              </Link>
              <Link
                to="/saved"
                className="px-10 py-3.5 text-sm font-medium tracking-wide transition-all duration-200 border text-white hover:bg-white/10"
                style={{ borderRadius: '4px', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                My trips
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className={`${contentClass} text-center py-8 text-steel-500 text-sm tracking-wide`}>
        For travelers who expect more
      </div>
    </div>
  )
}
