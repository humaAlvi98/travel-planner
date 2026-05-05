import { useState, useEffect } from 'react'

const CONSENT_KEY = 'vp_cookie_consent'

export function useCookieConsent() {
  const stored = typeof window !== 'undefined' ? localStorage.getItem(CONSENT_KEY) : null
  return {
    accepted: stored === 'accepted',
    declined: stored === 'declined',
    decided: stored !== null,
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(CONSENT_KEY)) {
      // Small delay so the banner doesn't flash on every page load before hydration
      const t = setTimeout(() => setVisible(true), 600)
      return () => clearTimeout(t)
    }
  }, [])

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted')
    setVisible(false)
  }

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
      data-testid="cookie-banner"
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 sm:px-6"
    >
      <div
        className="max-w-4xl mx-auto rounded-2xl shadow-lg border border-steel-200 p-5 flex flex-col sm:flex-row sm:items-center gap-4"
        style={{ backgroundColor: 'var(--luxury-cream)' }}
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[var(--luxury-charcoal)] leading-relaxed">
            We use essential cookies to keep you signed in and remember your preferences.
            Analytics cookies (Sentry) help us fix errors faster.{' '}
            <a
              href="/privacy"
              className="underline underline-offset-2 hover:opacity-70 transition-opacity"
              style={{ color: 'var(--luxury-gold)' }}
            >
              Privacy policy
            </a>
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={decline}
            data-testid="cookie-decline"
            className="px-4 py-2 text-sm font-medium rounded-full border border-steel-300 text-[var(--luxury-charcoal)] hover:border-steel-400 transition-colors"
          >
            Essential only
          </button>
          <button
            onClick={accept}
            data-testid="cookie-accept"
            className="px-5 py-2 text-sm font-semibold rounded-full text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--luxury-gold)' }}
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}
