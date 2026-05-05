import { useState } from 'react'
import { billingService } from '../services/api'

export default function UpgradeModal({ isOpen, onClose, tripId, tripName }) {
  const [selectedPlan, setSelectedPlan] = useState('single_trip')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleUpgrade = async () => {
    setLoading(true)
    setError('')

    try {
      const result = await billingService.createCheckoutSession(selectedPlan, tripId)
      const checkoutUrl =
        result?.checkout_url ||
        result?.checkoutUrl ||
        result?.url ||
        `${window.location.origin}/upgrade/success?demo=1&plan=${selectedPlan}${tripId ? `&trip_id=${tripId}` : ''}`

      window.location.assign(checkoutUrl)
    } catch (err) {
      // checkout error suppressed
      if (err.response?.status === 500 && err.response?.data?.detail?.includes('not configured')) {
        setError('Payment system is being set up. Please try again later or contact support.')
      } else {
        setError(err.response?.data?.detail || err.message || 'Failed to start checkout. Please try again.')
      }
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden flex flex-col md:flex-row">
        {/* Left - Header & Features */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-6 text-white md:w-2/5">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 md:hidden text-white/70 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="text-3xl mb-2">✨</div>
          <h2 className="text-xl font-bold mb-1">Upgrade to Premium</h2>
          <p className="text-blue-100 text-sm mb-6">Plan trips together with friends & family</p>

          <div className="space-y-3">
            {[
              'Invite unlimited collaborators',
              'Group voting on activities',
              'See who\'s confirmed vs pending',
              'Shared notes & comments',
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm text-pearl-200">{feature}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 opacity-60">
              <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded">Soon</span>
              <span className="text-sm">AI trip suggestions</span>
            </div>
          </div>
        </div>

        {/* Right - Pricing */}
        <div className="p-6 md:w-3/5 relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 hidden md:block text-steel-400 hover:text-steel-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <h3 className="font-semibold text-midnight-900 mb-4">Choose your plan</h3>

          <div className="space-y-2 mb-4">
            {/* Single Trip */}
            {tripId && (
              <button
                onClick={() => setSelectedPlan('single_trip')}
                className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                  selectedPlan === 'single_trip'
                    ? 'border-steel-500 bg-sapphire-50'
                    : 'border-steel-200 hover:border-steel-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-midnight-900 text-sm">This Trip Only</div>
                    <div className="text-xs text-steel-500 truncate max-w-[180px]">
                      {tripName || 'Unlock collaboration'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-semibold text-midnight-900">$9</div>
                    <div className="text-xs text-steel-500">one-time</div>
                  </div>
                </div>
              </button>
            )}

            {/* Monthly */}
            <button
              onClick={() => setSelectedPlan('monthly')}
              className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                selectedPlan === 'monthly'
                  ? 'border-steel-500 bg-sapphire-50'
                  : 'border-steel-200 hover:border-steel-300'
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-midnight-900 text-sm">Monthly</div>
                  <div className="text-xs text-steel-500">Unlimited trips</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl font-semibold text-midnight-900">$5</div>
                  <div className="text-xs text-steel-500">/month</div>
                </div>
              </div>
            </button>

            {/* Annual */}
            <button
              onClick={() => setSelectedPlan('annual')}
              className={`w-full p-3 rounded-lg border-2 text-left transition-all relative ${
                selectedPlan === 'annual'
                  ? 'border-steel-500 bg-sapphire-50'
                  : 'border-steel-200 hover:border-steel-300'
              }`}
            >
              <span className="absolute -top-2 right-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                Best Value
              </span>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-midnight-900 text-sm">Annual</div>
                  <div className="text-xs text-steel-500">Save 17%</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl font-semibold text-midnight-900">$50</div>
                  <div className="text-xs text-steel-500">/year</div>
                </div>
              </div>
            </button>
          </div>

          {error && (
            <div className="mb-3 p-2 bg-red-50 text-red-600 rounded-lg text-xs">
              {error}
            </div>
          )}

          <button
            onClick={handleUpgrade}
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold text-sm hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Starting checkout...' : 'Upgrade Now'}
          </button>

          <button
            onClick={onClose}
            disabled={loading}
            className="w-full py-2 text-steel-500 text-xs mt-2 hover:text-steel-700 disabled:opacity-50"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  )
}
