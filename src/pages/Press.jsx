export default function Press() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Hero */}
      <div className="text-center py-16">
        <h1 className="font-display text-5xl font-semibold text-midnight-900 mb-4">Press & Media</h1>
        <p className="text-xl text-steel-600 max-w-2xl mx-auto">
          Press coverage coming soon.
        </p>
      </div>

      {/* Brand Assets */}
      <section className="mb-16">
        <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-8">Brand Assets</h2>
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-white">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-sapphire-400 to-sapphire-400 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </div>
                <span className="text-2xl font-bold">VoyagePilot</span>
              </div>
              <p className="text-steel-400 mb-6">
                Download our logo, brand guidelines, and product screenshots for press use.
              </p>
              <button className="px-6 py-3 bg-white text-midnight-900 rounded-xl font-semibold hover:bg-steel-100 transition-colors">
                Download Press Kit
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="aspect-square bg-white/10 rounded-xl flex items-center justify-center">
                <div className="w-12 h-12 bg-gradient-to-br from-sapphire-400 to-sapphire-400 rounded-xl"></div>
              </div>
              <div className="aspect-square bg-white/10 rounded-xl flex items-center justify-center">
                <div className="w-12 h-12 bg-white rounded-xl"></div>
              </div>
              <div className="aspect-square bg-white/10 rounded-xl flex items-center justify-center">
                <div className="w-12 h-12 bg-midnight-900 rounded-xl border border-white/20"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="text-center py-12 bg-pearl-100 rounded-2xl">
        <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-4">Media Inquiries</h2>
        <p className="text-steel-600 mb-6">
          For press inquiries, interviews, or partnership opportunities:
        </p>
        <a
          href="mailto:press@voyagepilot.app"
          className="inline-flex items-center gap-2 px-6 py-3 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
          </svg>
          press@voyagepilot.app
        </a>
      </section>
    </div>
  )
}
