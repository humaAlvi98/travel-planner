import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/api'

export default function UpgradeSuccess() {
  const [searchParams] = useSearchParams()
  const { setUser } = useAuth()
  const [loading, setLoading] = useState(true)

  const plan = searchParams.get('plan')
  const tripId = searchParams.get('trip_id')
  const isSingleTrip = plan === 'single_trip'

  useEffect(() => {
    // Refresh user data to get updated premium status
    const refreshUser = async () => {
      try {
        const updatedUser = await authService.getProfile()
        setUser(updatedUser)
      } catch (e) {
        console.error('Failed to refresh user:', e)
      } finally {
        setLoading(false)
      }
    }

    // Small delay to ensure webhook has processed
    setTimeout(refreshUser, 2000)
  }, [setUser])

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-steel-200 w-full max-w-md text-center">
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-steel-600 mx-auto mb-4"></div>
            <p className="text-steel-600">
              {isSingleTrip ? 'Unlocking collaboration for your trip...' : 'Activating your premium account...'}
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="font-display text-2xl font-semibold text-midnight-900 mb-2">
              {isSingleTrip ? 'Trip Unlocked!' : 'Welcome to Premium!'}
            </h1>
            <p className="text-steel-600 mb-6">
              {isSingleTrip
                ? 'You can now invite collaborators to this trip and plan together!'
                : 'Your account has been upgraded. You can now invite collaborators to all your trips!'
              }
            </p>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-midnight-900 mb-2">What you can do now:</h3>
              <ul className="text-sm text-steel-600 space-y-1 text-left">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Invite collaborators
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Group voting on activities
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Shared notes & comments
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Assign tasks to collaborators
                </li>
              </ul>
            </div>

            {isSingleTrip && tripId ? (
              <Link
                to={`/trip/${tripId}`}
                className="block w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Back to Your Trip
              </Link>
            ) : (
              <Link
                to="/saved"
                className="block w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Start Planning Together
              </Link>
            )}

            {isSingleTrip && (
              <p className="text-xs text-steel-500 mt-4">
                Want unlimited trips? <Link to="/saved" className="text-steel-700 hover:underline">Upgrade to Premium</Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
