import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = () => {
    navigate(`/reset-password?email=${encodeURIComponent(email)}`)
  }

  if (sent) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
        <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200/80 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
          <div className="text-center mb-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">Check your email</h1>
            <p className="text-sm text-steel-600">
              If an account exists for <span className="font-medium text-[var(--luxury-charcoal)]">{email}</span>, we sent a 6-digit code to reset your password.
            </p>
          </div>

          <button
            onClick={handleContinue}
            className="w-full py-3 rounded-lg font-semibold text-white text-sm transition-all bg-sapphire-500 hover:bg-sapphire-600"
          >
            Enter Reset Code
          </button>

          <div className="mt-4 text-center">
            <button
              onClick={() => setSent(false)}
              type="button"
              className="text-steel-500 hover:text-steel-700 text-sm"
            >
              Try a different email
            </button>
          </div>

          <p className="text-center text-steel-500 mt-5 text-sm">
            <Link to="/login" className="font-medium hover:underline text-sapphire-500">
              Back to login
            </Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
      <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200/80 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
        <div className="text-center mb-4">
          <div className="w-16 h-16 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-steel-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">Forgot password?</h1>
          <p className="text-sm text-steel-600">
            No worries, we'll send you a reset code.
          </p>
        </div>

        {error && (
          <div className="bg-red-50/80 text-red-700 p-2.5 rounded-xl mb-4 text-sm border border-red-200/80">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-steel-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400 bg-white text-midnight-900 placeholder:text-steel-400 text-sm"
              placeholder="you@example.com"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-semibold text-white text-sm transition-all disabled:opacity-50 bg-sapphire-500 hover:bg-sapphire-600"
          >
            {loading ? 'Sending...' : 'Send Reset Code'}
          </button>
        </form>

        <p className="text-center text-steel-500 mt-5 text-sm">
          <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--luxury-gold)' }}>
            Back to login
          </Link>
        </p>
      </div>
    </div>
  )
}
