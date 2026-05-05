import { useEffect } from 'react'
import { useToast } from '../context/ToastContext'
import { setApiErrorHandler } from '../services/api'

/**
 * Registers a global API error handler so failed requests show a toast.
 * Must be mounted inside ToastProvider.
 */
export default function ApiErrorToaster() {
  const { error: showError } = useToast()

  useEffect(() => {
    setApiErrorHandler((err) => {
      const message = err?.message || 'Something went wrong. Try again.'
      showError(message, 5000)
    })
    return () => setApiErrorHandler(null)
  }, [showError])

  return null
}
