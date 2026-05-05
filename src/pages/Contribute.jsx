import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { localInsightsService } from '../services/api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

const categories = [
  { id: 'hidden_gems', label: 'Hidden Gems', icon: '💎', desc: 'Secret spots only locals know' },
  { id: 'food_drink', label: 'Food & Drink', icon: '🍽️', desc: 'Best restaurants, cafes, bars' },
  { id: 'neighborhood', label: 'Neighborhoods', icon: '🏘️', desc: 'Where to stay & explore' },
  { id: 'best_times', label: 'Best Times', icon: '📅', desc: 'When to visit, what to avoid' },
  { id: 'budget_tips', label: 'Budget Tips', icon: '💰', desc: 'Save money like a local' },
  { id: 'transportation', label: 'Getting Around', icon: '🚇', desc: 'Navigate like a pro' },
]

const benefits = [
  {
    icon: '🌍',
    title: 'Help Fellow Travelers',
    description: 'Your tips help thousands of travelers discover authentic experiences and avoid tourist traps.',
  },
  {
    icon: '🏆',
    title: 'Earn Recognition',
    description: 'Build your contributor profile, earn badges, and get recognized as a local expert.',
  },
  {
    icon: '✨',
    title: 'Shape the Platform',
    description: 'Top contributors get early access to features and direct input on what we build next.',
  },
  {
    icon: '🤝',
    title: 'Join a Community',
    description: 'Connect with other travelers and locals who share your passion for authentic travel.',
  },
]

const howItWorks = [
  { step: 1, title: 'Sign up for free', description: 'Create your VoyagePilot account in seconds' },
  { step: 2, title: 'Share your knowledge', description: 'Submit tips about places you know well' },
  { step: 3, title: 'Help travelers discover', description: 'Your tips appear in city guides worldwide' },
]

export default function Contribute() {
  const toast = useToast()
  const { user, isAuthenticated } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [step, setStep] = useState(1)

  // Form state
  const [destination, setDestination] = useState('')
  const [country, setCountry] = useState('')
  const [summary, setSummary] = useState('')
  const [tips, setTips] = useState([{ title: '', content: '', category: 'hidden_gems' }])

  const submitInsightMutation = useMutation({
    mutationFn: localInsightsService.submitInsight,
    onSuccess: () => {
      setStep(3)
      toast.success('Your tips have been submitted!')
    },
    onError: () => {
      toast.error('Failed to submit. Please try again.')
    },
  })

  const addTip = () => {
    setTips([...tips, { title: '', content: '', category: 'hidden_gems' }])
  }

  const updateTip = (index, field, value) => {
    const newTips = [...tips]
    newTips[index][field] = value
    setTips(newTips)
  }

  const removeTip = (index) => {
    setTips(tips.filter((_, i) => i !== index))
  }

  const handleSubmitInsight = () => {
    const insight = {
      destination,
      country: country || null,
      contributor_name: user?.name,
      contributor_type: 'local',
      contributor_email: user?.email,
      summary: summary || null,
      tips: tips.filter(t => t.title && t.content),
    }
    submitInsightMutation.mutate(insight)
  }

  const resetForm = () => {
    setStep(1)
    setDestination('')
    setCountry('')
    setSummary('')
    setTips([{ title: '', content: '', category: 'hidden_gems' }])
  }

  // If user is logged in and wants to contribute, show the form
  if (isAuthenticated && showForm) {
    return (
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Back button */}
          <button
            onClick={() => setShowForm(false)}
            className="flex items-center gap-2 text-steel-500 hover:text-steel-700 mb-6 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden shadow-lg">
            {/* Header */}
            <div className="bg-gradient-to-r from-sapphire-50 to-pearl-100 px-6 py-5 border-b border-steel-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-steel-600 flex items-center justify-center text-white font-semibold text-lg">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="font-semibold text-midnight-900">Contributing as {user?.name}</div>
                  <div className="text-sm text-steel-500">Share what you know about a destination</div>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6">
              {/* Step 1: Destination */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-midnight-900 mb-1">Where are your tips for?</h2>
                    <p className="text-steel-500">Share insider knowledge about a place you know well</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-steel-700 mb-2">City / Destination *</label>
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g., Tokyo, Barcelona, Marrakech"
                        className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-steel-700 mb-2">Country</label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="e.g., Japan, Spain, Morocco"
                        className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-2">Quick overview</label>
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="What makes this place special? Any general advice for visitors?"
                      rows={3}
                      className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all resize-none"
                    />
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    disabled={!destination}
                    className="w-full py-4 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 disabled:bg-steel-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Continue to Tips
                  </button>
                </div>
              )}

              {/* Step 2: Tips */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-midnight-900 mb-1">Share your insider tips</h2>
                    <p className="text-steel-500">The more specific and helpful, the better!</p>
                  </div>

                  <div className="space-y-4">
                    {tips.map((tip, index) => (
                      <div key={index} className="bg-pearl-100 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-midnight-900">Tip #{index + 1}</span>
                          {tips.length > 1 && (
                            <button onClick={() => removeTip(index)} className="text-red-500 hover:text-red-700 text-sm">
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-steel-700 mb-2">Category</label>
                            <select
                              value={tip.category}
                              onChange={(e) => updateTip(index, 'category', e.target.value)}
                              className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all bg-white"
                            >
                              {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
                              ))}
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-steel-700 mb-2">Title *</label>
                            <input
                              type="text"
                              value={tip.title}
                              onChange={(e) => updateTip(index, 'title', e.target.value)}
                              placeholder="e.g., Best sunset spot in the city"
                              className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-steel-700 mb-2">Details *</label>
                          <textarea
                            value={tip.content}
                            onChange={(e) => updateTip(index, 'content', e.target.value)}
                            placeholder="Share specifics - exact location, best times, prices, what to order, insider tricks..."
                            rows={3}
                            className="w-full px-4 py-3 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-500 focus:border-sapphire-500 transition-all resize-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={addTip}
                    className="w-full py-4 border-2 border-dashed border-steel-300 rounded-xl text-steel-500 hover:border-sapphire-400 hover:text-sapphire-600 transition-colors font-medium"
                  >
                    + Add Another Tip
                  </button>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="px-6 py-4 border border-steel-300 rounded-xl font-medium hover:bg-pearl-100 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitInsight}
                      disabled={!tips.some(t => t.title && t.content) || submitInsightMutation.isPending}
                      className="flex-1 py-4 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 disabled:bg-steel-300 disabled:cursor-not-allowed transition-colors"
                    >
                      {submitInsightMutation.isPending ? 'Submitting...' : 'Submit Tips'}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Success */}
              {step === 3 && (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-midnight-900 mb-2">Thank you!</h2>
                  <p className="text-steel-600 mb-6 max-w-md mx-auto">
                    Your tips for {destination} have been submitted. You're helping travelers discover authentic experiences!
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={resetForm}
                      className="px-6 py-3 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors"
                    >
                      Share More Tips
                    </button>
                    <Link
                      to="/explore"
                      className="px-6 py-3 border border-steel-300 rounded-xl font-semibold hover:bg-pearl-100 transition-colors"
                    >
                      Explore Places
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Main landing page (shown to everyone, logged in or not)
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Hero Section */}
      <div className="py-16 md:py-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-sapphire-50 text-sapphire-700 rounded-full text-sm font-medium mb-6">
          <span className="text-lg">🌍</span>
          Join 2,000+ local experts worldwide
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-midnight-900 mb-6 leading-tight">
          Share your local knowledge.<br />
          <span className="text-sapphire-600">Help travelers explore better.</span>
        </h1>

        <p className="text-xl text-steel-600 max-w-2xl mx-auto mb-10 leading-relaxed">
          You know your city like no guidebook ever could. Share your favorite hidden gems,
          local tips, and insider secrets with travelers around the world.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isAuthenticated ? (
            <button
              onClick={() => setShowForm(true)}
              className="px-8 py-4 bg-sapphire-500 text-white rounded-xl font-semibold text-lg hover:bg-sapphire-600 transition-colors shadow-luxury"
            >
              Start Contributing
            </button>
          ) : (
            <>
              <Link
                to="/register"
                className="px-8 py-4 bg-sapphire-500 text-white rounded-xl font-semibold text-lg hover:bg-sapphire-600 transition-colors shadow-luxury"
              >
                Create Free Account
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 border border-steel-300 text-steel-700 rounded-xl font-semibold text-lg hover:bg-pearl-100 transition-colors"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* What You Can Share */}
      <div className="py-16 border-t border-steel-200">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-4">What can you share?</h2>
          <p className="text-lg text-steel-600 max-w-2xl mx-auto">
            From your favorite coffee shop to the best time to visit a landmark,
            every tip helps travelers have more authentic experiences.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-xl border border-steel-200 p-5 text-center hover:border-sapphire-300 hover:shadow-lg transition-all"
            >
              <div className="text-3xl mb-3">{cat.icon}</div>
              <h3 className="font-semibold text-midnight-900 mb-1">{cat.label}</h3>
              <p className="text-sm text-steel-500">{cat.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why Contribute */}
      <div className="py-16 border-t border-steel-200">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-4">Why become a contributor?</h2>
          <p className="text-lg text-steel-600 max-w-2xl mx-auto">
            Join a community of passionate travelers and locals making travel more authentic.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, i) => (
            <div key={i} className="bg-white rounded-xl border border-steel-200 p-6 hover:shadow-lg transition-all">
              <div className="text-4xl mb-4">{benefit.icon}</div>
              <h3 className="text-lg font-semibold text-midnight-900 mb-2">{benefit.title}</h3>
              <p className="text-steel-600">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="py-16 border-t border-steel-200">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-4">How it works</h2>
          <p className="text-lg text-steel-600">It only takes a few minutes to start helping travelers worldwide.</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            {howItWorks.map((item, i) => (
              <div key={i} className="flex-1 text-center">
                <div className="w-14 h-14 rounded-full bg-steel-600 text-white font-bold text-xl flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-midnight-900 mb-2">{item.title}</h3>
                <p className="text-steel-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 border-t border-steel-200 mb-8">
        <div className="bg-midnight-800 rounded-2xl p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to share your local expertise?
          </h2>
          <p className="text-lg text-steel-300 max-w-xl mx-auto mb-8">
            Your insider knowledge could help thousands of travelers discover
            authentic experiences they'd never find in a guidebook.
          </p>
          {isAuthenticated ? (
            <button
              onClick={() => setShowForm(true)}
              className="px-8 py-4 bg-sapphire-500 text-white rounded-xl font-semibold text-lg hover:bg-sapphire-600 transition-colors"
            >
              Start Contributing Now
            </button>
          ) : (
            <Link
              to="/register"
              className="inline-block px-8 py-4 bg-sapphire-500 text-white rounded-xl font-semibold text-lg hover:bg-sapphire-600 transition-colors"
            >
              Create Your Free Account
            </Link>
          )}
        </div>
      </div>

    </div>
  )
}
