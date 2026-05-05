import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'
import { useToast } from '../context/ToastContext'
import { getInitials, getRoleColor, getAvatarColor } from '../utils/collaborators'

export default function InviteCollaboratorModal({ isOpen, onClose, tripId, collaborators = [], isOwner }) {
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('editor')
  const [shareLink, setShareLink] = useState(null)
  const [copied, setCopied] = useState(false)
  const queryClient = useQueryClient()
  const toast = useToast()

  const inviteMutation = useMutation({
    mutationFn: ({ email, role }) => tripService.inviteCollaborator(tripId, email, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', tripId] })
      setInviteEmail('')
      toast.success('Invitation sent!')
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to send invitation')
    },
  })

  const removeMutation = useMutation({
    mutationFn: (userId) => tripService.removeCollaborator(tripId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', tripId] })
      toast.success('Collaborator removed')
    },
  })

  const handleInvite = (e) => {
    e.preventDefault()
    if (inviteEmail.trim()) {
      inviteMutation.mutate({ email: inviteEmail.trim(), role: inviteRole })
    }
  }

  const generateShareLink = async () => {
    try {
      const result = await tripService.shareTrip(tripId)
      const link = `${window.location.origin}/shared/${result.shareCode}`
      setShareLink(link)
    } catch (e) {
      toast.error('Failed to generate share link')
    }
  }

  const copyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink)
      setCopied(true)
      toast.success('Link copied!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Invite Your Travel Crew</h2>
              <p className="text-blue-100 text-sm mt-1">Plan together, travel better</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Invite by Email */}
          <form onSubmit={handleInvite} className="mb-6">
            <label className="block text-sm font-medium text-steel-700 mb-2">
              Invite by email
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-steel-300 rounded-xl focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                placeholder="friend@example.com"
              />
              <button
                type="submit"
                disabled={!inviteEmail.trim() || inviteMutation.isPending}
                className="px-5 py-2.5 bg-midnight-900 text-pearl-100 rounded-xl hover:bg-midnight-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {inviteMutation.isPending ? 'Sending...' : 'Send'}
              </button>
            </div>

            {/* Role Selection */}
            <div className="flex gap-3 mt-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="editor"
                  checked={inviteRole === 'editor'}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="text-steel-700 focus:ring-sapphire-400"
                />
                <span className="text-sm text-steel-700">
                  <span className="font-medium">Editor</span>
                  <span className="text-steel-500 ml-1">- Can add & edit</span>
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value="viewer"
                  checked={inviteRole === 'viewer'}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="text-steel-700 focus:ring-sapphire-400"
                />
                <span className="text-sm text-steel-700">
                  <span className="font-medium">Viewer</span>
                  <span className="text-steel-500 ml-1">- View only</span>
                </span>
              </label>
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-steel-200"></div>
            <span className="text-sm text-steel-400">or</span>
            <div className="flex-1 h-px bg-steel-200"></div>
          </div>

          {/* Share Link */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-steel-700 mb-2">
              Share a link
            </label>
            {!shareLink ? (
              <button
                onClick={generateShareLink}
                className="w-full px-4 py-3 border-2 border-dashed border-steel-300 rounded-xl text-steel-600 hover:border-steel-400 hover:text-steel-700 hover:bg-sapphire-50 transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Generate shareable link
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareLink}
                  className="flex-1 px-4 py-2.5 bg-pearl-100 border border-steel-200 rounded-xl text-sm text-steel-600"
                />
                <button
                  onClick={copyLink}
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                    copied
                      ? 'bg-green-100 text-green-700'
                      : 'bg-steel-100 text-steel-700 hover:bg-steel-200'
                  }`}
                >
                  {copied ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              </div>
            )}
            <p className="text-xs text-steel-500 mt-2">
              Anyone with this link can view (but not edit) your trip
            </p>
          </div>

          {/* Current Team */}
          {collaborators.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-steel-700 mb-3">
                Travel Crew ({collaborators.length})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {collaborators.map((collab, index) => (
                  <div
                    key={collab.userId}
                    className="flex items-center justify-between p-3 bg-pearl-100 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium text-white ${getAvatarColor(collab.role, index)}`}
                      >
                        {getInitials(collab.name)}
                      </div>
                      <div>
                        <div className="font-medium text-midnight-900">{collab.name}</div>
                        <div className="text-xs text-steel-500">{collab.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getRoleColor(collab.role)}`}>
                        {collab.role}
                      </span>
                      {isOwner && collab.role !== 'owner' && (
                        <button
                          onClick={() => removeMutation.mutate(collab.userId)}
                          className="p-1.5 text-steel-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
