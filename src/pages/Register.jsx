import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/api'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const response = await authService.register(email, password, name)
      if (response.requiresVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(email)}`)
      } else {
        navigate('/')
      }
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError('Unable to connect to the server. Please check if the backend is running.')
      } else if (err.response?.status === 400) {
        setError(err.response?.data?.detail || 'This email is already registered. Try logging in instead.')
      } else if (err.response?.status === 422) {
        const validationErrors = err.response?.data?.error
        if (Array.isArray(validationErrors)) {
          const messages = validationErrors.map(e => e.msg).join('. ')
          setError(messages || 'Please check your input and try again.')
        } else {
          setError('Invalid input. Please check your details and try again.')
        }
      } else if (err.response?.status === 500) {
        setError('Server error. Please try again later or contact support.')
      } else {
        setError(err.response?.data?.detail || err.message || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
      <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200 shadow-sm bg-pearl-100">
        <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-4 text-center">
          Create Account
        </h1>

        {error && (
          <div className="bg-red-50/80 text-red-700 p-2.5 rounded-xl mb-4 text-sm border border-red-200/80">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-steel-700 mb-1">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400 bg-white text-midnight-900 placeholder:text-steel-400 text-sm"
              placeholder="Your name"
            />
          </div>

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

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-steel-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400 bg-white text-midnight-900 placeholder:text-steel-400 text-sm"
              placeholder="At least 6 characters"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-steel-700 mb-1">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 border border-steel-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400 bg-white text-midnight-900 placeholder:text-steel-400 text-sm"
              placeholder="Confirm your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-sapphire-500 hover:bg-sapphire-600 font-semibold text-white text-sm transition-all disabled:opacity-50">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-steel-500 mt-5 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--luxury-gold)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
