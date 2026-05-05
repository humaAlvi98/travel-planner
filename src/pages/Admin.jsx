import { useState, useEffect } from 'react'
import PageContainer from '../components/PageContainer'
import { localInsightsService } from '../services/api'
import { useToast } from '../context/ToastContext'

export default function Admin() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [verifyId, setVerifyId] = useState('')
  const [verifying, setVerifying] = useState(false)
  const { success, error: toastError } = useToast()

  useEffect(() => {
    let cancelled = false
    localInsightsService
      .getTourismBoardApplications('pending')
      .then((data) => {
        if (!cancelled) setApplications(Array.isArray(data) ? data : [])
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message || 'Failed to load applications')
          toastError(e.message || 'Failed to load applications')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [toastError])

  const handleVerifyById = async (e) => {
    e.preventDefault()
    const id = verifyId.trim()
    if (!id) return
    setVerifying(true)
    try {
      await localInsightsService.verifyInsight(id)
      success('Insight verified')
      setVerifyId('')
    } catch (e) {
      toastError(e.message || 'Verify failed')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <PageContainer>
      <div className="max-w-screen-2xl mx-auto py-8">
        <h1 className="text-2xl font-display font-semibold text-[var(--luxury-charcoal)] mb-2">
          Admin Dashboard
        </h1>
        <p className="text-steel-600 mb-8">Tourism board applications and insight verification.</p>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-steel-300 border-t-[var(--luxury-gold)]" />
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-800 px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {!loading && (
          <>
            <section className="mb-10">
              <h2 className="text-lg font-medium text-midnight-800 mb-4">Verify insight by ID</h2>
              <form onSubmit={handleVerifyById} className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  value={verifyId}
                  onChange={(e) => setVerifyId(e.target.value)}
                  placeholder="Local insight ID (MongoDB ObjectId)"
                  className="flex-1 min-w-[200px] px-3 py-2 border border-steel-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={verifying || !verifyId.trim()}
                  className="px-4 py-2 bg-midnight-800 text-white rounded-lg hover:bg-steel-700 disabled:opacity-50"
                >
                  {verifying ? 'Verifying…' : 'Verify'}
                </button>
              </form>
            </section>

            <section>
              <h2 className="text-lg font-medium text-midnight-800 mb-4">Pending tourism board applications</h2>
              {applications.length === 0 ? (
                <p className="text-steel-500">No pending applications.</p>
              ) : (
                <ul className="space-y-4">
                  {applications.map((app) => (
                    <li key={app.id} className="border border-steel-200 rounded-lg p-4 bg-white shadow-sm">
                      <p className="font-medium text-midnight-800">{app.organization_name || app.destination || '—'}</p>
                      <p className="text-sm text-steel-500">{app.contact_email || app.email || '—'}</p>
                      {app.destination && <p className="text-sm text-steel-600 mt-1">Destination: {app.destination}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </PageContainer>
  )
}
