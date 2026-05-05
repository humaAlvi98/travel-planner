import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { authService } from '../services/api'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const emailParam = searchParams.get('email') || ''

  const [step, setStep] = useState('code')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [resetToken, setResetToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const inputRefs = useRef([])

  useEffect(() => {
    if (step === 'code') {
      inputRefs.current[0]?.focus()
    }
  }, [step])

  const handleCodeChange = (index, value) => {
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
        handleVerifyCode(fullCode)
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
            handleVerifyCode(newCode.join(''))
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
        handleVerifyCode(newCode.join(''))
      }
    }
  }

  const handleVerifyCode = async (fullCode) => {
    if (!emailParam) {
      setError('Email not found. Please start over.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await authService.verifyResetCode(emailParam, fullCode)
      setResetToken(response.resetToken)
      setStep('password')
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Invalid or expired code')
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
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
      await authService.resetPassword(emailParam, resetToken, password)
      setStep('success')
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  const handleResendCode = async () => {
    if (!emailParam) return

    setLoading(true)
    setError('')

    try {
      await authService.forgotPassword(emailParam)
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      setError('Failed to resend code')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'success') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
        <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200/80 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">Password reset!</h1>
            <p className="text-sm text-steel-600">
              Your password has been successfully reset.
            </p>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 rounded-lg font-semibold text-white text-sm transition-all bg-sapphire-500 hover:bg-sapphire-600"
          >
            Sign in with new password
          </button>
        </div>
      </div>
    )
  }

  if (step === 'password') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
        <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200/80 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-steel-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">Set new password</h1>
            <p className="text-sm text-steel-600">
              Choose a strong password for your account.
            </p>
          </div>

          {error && (
            <div className="bg-red-50/80 text-red-700 p-2.5 rounded-xl mb-4 text-sm border border-red-200/80">
              {error}
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-steel-700 mb-1">
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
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
              className="w-full py-3 rounded-lg font-semibold text-white text-sm transition-all disabled:opacity-50 bg-sapphire-500 hover:bg-sapphire-600"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full py-12 sm:py-16">
      <div className="w-full max-w-md px-4 sm:px-6 py-6 sm:py-7 rounded-2xl border border-steel-200/80 shadow-sm" style={{ backgroundColor: 'var(--luxury-cream)' }}>
        <div className="text-center mb-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(30, 95, 204, 0.1)' }}>
            <svg className="w-8 h-8" style={{ color: 'var(--luxury-gold)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="font-display text-xl font-semibold text-[var(--luxury-charcoal)] mb-2">Enter reset code</h1>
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

        <div className="flex justify-center gap-2 mb-6">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={el => inputRefs.current[index] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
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
            onClick={handleResendCode}
            disabled={loading}
            className="font-medium disabled:opacity-50 hover:underline text-sm text-sapphire-500"
          >
            Resend code
          </button>
        </div>

        <div className="pt-5 border-t border-steel-200 text-center">
          <Link to="/forgot-password" className="text-steel-500 hover:text-steel-700 text-sm">
            Use a different email
          </Link>
        </div>
      </div>
    </div>
  )
}
