import { Link } from 'react-router-dom'
import PageContainer from '../components/PageContainer'

export default function Careers() {
  return (
    <PageContainer>
      <div className="text-center py-5 md:py-6">
        <h1 className="text-2xl md:text-3xl font-bold text-midnight-900 mb-3">
          Help people discover the world
        </h1>
        <p className="text-steel-600 max-w-2xl mx-auto text-sm">
          We're building the future of travel planning. If you're passionate about
          creating meaningful experiences for travelers, we'd love to hear from you.
        </p>
      </div>

      <section className="bg-midnight-900 rounded-xl p-6 mb-8 text-white">
        <h2 className="text-xl font-bold mb-4 text-center">How We Work</h2>
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <h3 className="text-xl font-semibold mb-3 text-sapphire-400">Move Fast, Stay Grounded</h3>
            <p className="text-steel-300">
              We ship quickly but thoughtfully. Every feature should make travel planning
              genuinely better for our users.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-sapphire-400">Default to Transparency</h3>
            <p className="text-steel-300">
              Information flows freely. Everyone has context to make good decisions
              and understand how their work connects to our mission.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-sapphire-400">Travel is Research</h3>
            <p className="text-steel-300">
              We use our own product constantly. Team trips, personal adventures, and
              customer feedback all inform what we build next.
            </p>
          </div>
        </div>
      </section>

      <section id="openings" className="mb-8">
        <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4 text-center">Open Positions</h2>

        <div className="bg-white rounded-xl border border-steel-200 p-6 text-center">
          <div className="w-16 h-16 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="font-display text-2xl font-semibold text-midnight-900 mb-3">No open positions right now</h3>
          <p className="text-steel-600 max-w-md mx-auto mb-2">
            We don't have any openings at the moment, but we're always interested in hearing from talented people.
          </p>
          <p className="text-steel-500 text-sm">
            Check back later or send us a general inquiry below.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-br bg-midnight-900 rounded-xl p-6 text-center text-white">
        <h2 className="text-xl font-bold mb-2">Interested in working with us?</h2>
        <p className="text-white/80 mb-6 max-w-lg mx-auto text-sm">
          Send us your resume and tell us how you'd like to contribute.
          We'll keep you in mind for future openings.
        </p>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-steel-700 rounded-xl font-semibold hover:bg-sapphire-50 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
          Get in Touch
        </Link>
      </section>
    </PageContainer>
  )
}
