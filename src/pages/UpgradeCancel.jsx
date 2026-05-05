import { Link } from 'react-router-dom'

export default function UpgradeCancel() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-steel-200 w-full max-w-md text-center">
        <div className="text-5xl mb-4">🤔</div>
        <h1 className="font-display text-2xl font-semibold text-midnight-900 mb-2">
          Changed your mind?
        </h1>
        <p className="text-steel-600 mb-6">
          No worries! You can upgrade anytime when you're ready to plan trips with friends.
        </p>

        <div className="space-y-3">
          <Link
            to="/saved"
            className="block w-full py-3 bg-steel-100 text-steel-700 rounded-xl font-medium hover:bg-steel-200 transition-colors"
          >
            Back to My Trips
          </Link>

          <p className="text-xs text-steel-500 mt-4">
            Questions? Contact us at support@voyagepilot.app
          </p>
        </div>
      </div>
    </div>
  )
}
