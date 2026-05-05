import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authService } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const emailParam = searchParams.get('email') || ''

  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const { setUser, setToken } = useAuth()
  const navigate = useNavigate()

  const inputRefs = useRef([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  const handleChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    setError('')

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    if (value && index === 5) {
      const fullCode = newCode.join('')
      if (fullCode.length === 6) {
        handleVerify(fullCode)
      }
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      navigator.clipboard.readText().then(text => {
        const digits = text.replace(/\D/g, '').slice(0, 6).split('')
        if (digits.length > 0) {
          const newCode = [...code]
          digits.forEach((digit, i) => {
            if (i < 6) newCode[i] = digit
          })
          setCode(newCode)
          const lastIndex = Math.min(digits.length - 1, 5)
          inputRefs.current[lastIndex]?.focus()
          if (digits.length === 6) {
            handleVerify(newCode.join(''))
          }
        }
      })
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    const digits = text.replace(/\D/g, '').slice(0, 6).split('')
    if (digits.length > 0) {
      const newCode = [...code]
      digits.forEach((digit, i) => {
        if (i < 6) newCode[i] = digit
      })
      setCode(newCode)
      const lastIndex = Math.min(digits.length - 1, 5)
      inputRefs.current[lastIndex]?.focus()
      if (digits.length === 6) {
        handleVerify(newCode.join(''))
      }
    }
  }

  const handleVerify = async (fullCode) => {
    if (!emailParam) {
      setError('Email not found. Please go back and register again.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await authService.verifyEmail(emailParam, fullCode)
      setToken(response.token)
      setUser(response.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Invalid verification code')
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!emailParam) return

    setResending(true)
    setError('')
    setResendSuccess(false)

    try {
      await authService.resendVerification(emailParam)
      setResendSuccess(true)
      setTimeout(() => setResendSuccess(false), 5000)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to resend code')
    } finally {
      setResending(false)
    }
  }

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
            We sent a 6-digit code to
          </p>
          <p className="font-medium text-[var(--luxury-charcoal)] text-sm">{emailParam}</p>
        </div>

        {error && (
          <div className="bg-red-50/80 text-red-700 p-2.5 rounded-xl mb-4 text-sm border border-red-200/80 text-center">
            {error}
          </div>
        )}

        {resendSuccess && (
          <div className="bg-green-50/80 text-green-700 p-2.5 rounded-xl mb-4 text-sm border border-green-200/80 text-center">
            New code sent! Check your email.
          </div>
        )}

        <div className="flex justify-center gap-2 mb-6">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={el => inputRefs.current[index] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              disabled={loading}
              className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                digit ? 'bg-steel-50' : 'border-steel-300 bg-white'
              } ${loading ? 'opacity-50' : ''}`}
              style={digit ? { borderColor: 'var(--luxury-gold)', outlineColor: 'var(--luxury-gold)' } : { borderColor: '#d6d3d1' }}
            />
          ))}
        </div>

        {loading && (
          <div className="flex justify-center mb-4">
            <svg className="animate-spin h-6 w-6" style={{ color: 'var(--luxury-gold)' }} viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        )}

        <div className="text-center mb-5">
          <p className="text-steel-600 text-sm mb-2">
            Didn't receive the code?
          </p>
          <button
            onClick={handleResend}
            disabled={resending}
            className="font-medium disabled:opacity-50 hover:underline text-sm"
            style={{ color: 'var(--luxury-gold)' }}
          >
            {resending ? 'Sending...' : 'Resend code'}
          </button>
        </div>

        <div className="pt-5 border-t border-steel-200 text-center">
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="text-steel-500 hover:text-steel-700 text-sm"
          >
            Use a different email
          </button>
        </div>
      </div>
    </div>
  )
}
