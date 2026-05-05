import { Link } from 'react-router-dom'

const values = [
  {
    icon: '🌍',
    title: 'Travel Changes Lives',
    description: 'We believe travel broadens perspectives, builds empathy, and creates lasting memories. Our mission is to make meaningful travel accessible to everyone.',
  },
  {
    icon: '🤝',
    title: 'Community First',
    description: 'The best travel tips come from real people. We\'re building a community of travelers who share authentic, helpful insights.',
  },
  {
    icon: '✨',
    title: 'Delight in Details',
    description: 'From the perfect restaurant recommendation to a hidden viewpoint, we obsess over the details that turn good trips into great ones.',
  },
  {
    icon: '🔮',
    title: 'AI as a Superpower',
    description: 'We use AI to understand your unique preferences and surface personalized recommendations you\'d never find on your own.',
  },
]

export default function About() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Hero */}
      <div className="text-center py-16">
        <h1 className="font-display text-5xl font-semibold text-midnight-900 mb-6">
          We're making travel planning<br />
          <span className="text-sapphire-500">actually enjoyable</span>
        </h1>
        <p className="text-xl text-steel-600 max-w-2xl mx-auto">
          VoyagePilot combines AI-powered recommendations with community insights
          to help you plan trips that feel like adventures, not chores.
        </p>
      </div>

      {/* Story */}
      <section className="mb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-6">Our Story</h2>
            <div className="space-y-4 text-steel-600">
              <p>
                It started with a spreadsheet. Our founders were planning a group trip to Japan
                and found themselves drowning in browser tabs, conflicting recommendations, and
                a Google Doc that nobody could agree on.
              </p>
              <p>
                "There has to be a better way," they thought. Existing tools were either too
                rigid (cookie-cutter itineraries) or too chaotic (endless lists with no structure).
                What they wanted was something that understood their vibe and helped the whole
                group collaborate.
              </p>
              <p>
                So they built it. VoyagePilot combines the intelligence of AI with the wisdom
                of real travelers to create personalized itineraries that actually make sense.
                No more endless research. No more FOMO. Just trips that feel like you.
              </p>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1522199710521-72d69614c702?w=800&q=80"
              alt="Team planning"
              className="rounded-2xl shadow-lg"
            />
            <div className="absolute -bottom-6 -left-6 bg-sapphire-500 text-white p-4 rounded-xl shadow-lg">
              <div className="text-3xl font-bold">2023</div>
              <div className="text-sapphire-100">Founded</div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mb-20">
        <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-8 text-center">What We Believe</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {values.map((value) => (
            <div key={value.title} className="bg-white rounded-2xl border border-steel-200 p-6">
              <div className="text-4xl mb-4">{value.icon}</div>
              <h3 className="font-display text-xl font-semibold text-midnight-900 mb-2">{value.title}</h3>
              <p className="text-steel-600">{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="mb-20">
        <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-8 text-center">Meet the Team</h2>
        <div className="bg-white rounded-2xl border border-steel-200 p-12 text-center">
          <div className="w-16 h-16 bg-sapphire-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-sapphire-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
          </div>
          <p className="text-steel-600 max-w-md mx-auto mb-6">
            We're a passionate group of travelers and engineers building the future of trip planning.
          </p>
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 px-6 py-3 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors"
          >
            Join Our Team
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br bg-midnight-900 rounded-2xl p-12 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to plan your next adventure?</h2>
        <p className="text-white/80 mb-8 max-w-lg mx-auto">
          Start planning smarter trips with AI-powered recommendations and local insights.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-sapphire-600 rounded-xl font-semibold hover:bg-sapphire-50 transition-colors"
        >
          Start Exploring
        </Link>
      </section>
    </div>
  )
}
