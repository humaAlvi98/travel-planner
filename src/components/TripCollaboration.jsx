import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'
import { getInitials, getRoleColor } from '../utils/collaborators'

export default function TripCollaboration({ tripId, isOwner }) {
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('editor')
  const queryClient = useQueryClient()

  const { data: collaborators, isLoading } = useQuery({
    queryKey: ['collaborators', tripId],
    queryFn: () => tripService.getCollaborators(tripId),
    enabled: !!tripId,
  })

  const inviteMutation = useMutation({
    mutationFn: ({ email, role }) => tripService.inviteCollaborator(tripId, email, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', tripId] })
      setShowInviteModal(false)
      setInviteEmail('')
    },
  })

  const removeMutation = useMutation({
    mutationFn: (userId) => tripService.removeCollaborator(tripId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators', tripId] })
    },
  })

  const handleInvite = (e) => {
    e.preventDefault()
    if (inviteEmail.trim()) {
      inviteMutation.mutate({ email: inviteEmail.trim(), role: inviteRole })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-steel-200 animate-pulse"></div>
      </div>
    )
  }

  const allCollaborators = [
    collaborators?.owner,
    ...(collaborators?.collaborators || [])
  ].filter(Boolean)

  return (
    <div className="flex items-center gap-2">
      {/* Collaborator Avatars */}
      <div className="flex -space-x-2">
        {allCollaborators.slice(0, 5).map((collab, i) => (
          <div
            key={collab.userId}
            className="relative group"
            style={{ zIndex: 10 - i }}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 border-white ${
                collab.role === 'owner' ? 'bg-sapphire-500 text-white' : 'bg-steel-600 text-white'
              }`}
              title={`${collab.name} (${collab.role})`}
            >
              {getInitials(collab.name)}
            </div>
            {/* Tooltip */}
            <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 hidden group-hover:block z-20">
              <div className="bg-midnight-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                {collab.name}
                <span className="text-steel-400 ml-1">({collab.role})</span>
              </div>
            </div>
          </div>
        ))}
        {allCollaborators.length > 5 && (
          <div className="w-8 h-8 rounded-full bg-steel-200 flex items-center justify-center text-xs font-medium text-steel-600 border-2 border-white">
            +{allCollaborators.length - 5}
          </div>
        )}
      </div>

      {/* Invite Button */}
      {isOwner && (
        <button
          onClick={() => setShowInviteModal(true)}
          className="w-8 h-8 rounded-full bg-steel-100 hover:bg-steel-200 flex items-center justify-center text-steel-600 transition-colors"
          title="Invite collaborator"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Invite Collaborator</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-steel-500 hover:text-steel-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleInvite}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
                    placeholder="friend@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">
                    Role
                  </label>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="role"
                        value="editor"
                        checked={inviteRole === 'editor'}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="text-steel-700"
                      />
                      <span className="text-sm">
                        <span className="font-medium">Editor</span>
                        <span className="text-steel-500 ml-1">Can edit & comment</span>
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="role"
                        value="viewer"
                        checked={inviteRole === 'viewer'}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="text-steel-700"
                      />
                      <span className="text-sm">
                        <span className="font-medium">Viewer</span>
                        <span className="text-steel-500 ml-1">Can only view</span>
                      </span>
                    </label>
                  </div>
                </div>

                {inviteMutation.isError && (
                  <p className="text-red-600 text-sm">
                    {inviteMutation.error?.response?.data?.detail || 'Failed to invite user'}
                  </p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 px-4 py-2 border border-steel-300 rounded-lg hover:bg-pearl-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviteMutation.isPending}
                  className="flex-1 px-4 py-2 bg-midnight-900 text-pearl-100 rounded-lg hover:bg-midnight-700 disabled:opacity-50"
                >
                  {inviteMutation.isPending ? 'Inviting...' : 'Send Invite'}
                </button>
              </div>
            </form>

            {/* Current Collaborators */}
            {allCollaborators.length > 1 && (
              <div className="mt-6 pt-6 border-t border-steel-200">
                <h4 className="text-sm font-medium text-steel-700 mb-3">
                  Team Members ({allCollaborators.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {allCollaborators.map((collab) => (
                    <div
                      key={collab.userId}
                      className="flex items-center justify-between py-2"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                            collab.role === 'owner' ? 'bg-sapphire-500 text-white' : 'bg-steel-600 text-white'
                          }`}
                        >
                          {getInitials(collab.name)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-midnight-900">{collab.name}</div>
                          <div className="text-xs text-steel-500">{collab.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded ${getRoleColor(collab.role)}`}>
                          {collab.role}
                        </span>
                        {isOwner && collab.role !== 'owner' && (
                          <button
                            onClick={() => removeMutation.mutate(collab.userId)}
                            className="text-red-500 hover:text-red-700 p-1"
                            title="Remove collaborator"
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
      )}
    </div>
  )
}

// Event voting component to be used in event cards
export function EventVoting({ tripId, dayNumber, eventId, initialVotes = {}, initialScore = 0, currentUserId }) {
  const queryClient = useQueryClient()
  const [localVote, setLocalVote] = useState(initialVotes[currentUserId] || 0)
  const [localScore, setLocalScore] = useState(initialScore)

  const voteMutation = useMutation({
    mutationFn: (vote) => tripService.voteOnEvent(tripId, dayNumber, eventId, vote),
    onSuccess: (data) => {
      setLocalVote(data.yourVote)
      setLocalScore(data.voteScore)
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
    },
  })

  const handleVote = (vote) => {
    // If clicking same vote, remove it (toggle)
    const newVote = localVote === vote ? 0 : vote
    setLocalVote(newVote)
    setLocalScore(localScore - localVote + newVote)
    voteMutation.mutate(newVote)
  }

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleVote(1)}
        className={`p-1 rounded transition-colors ${
          localVote === 1 ? 'text-green-600 bg-green-50' : 'text-steel-400 hover:text-green-600'
        }`}
        title="Upvote"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
      </button>
      <span className={`text-sm font-medium min-w-[20px] text-center ${
        localScore > 0 ? 'text-green-600' : localScore < 0 ? 'text-red-600' : 'text-steel-500'
      }`}>
        {localScore}
      </span>
      <button
        onClick={() => handleVote(-1)}
        className={`p-1 rounded transition-colors ${
          localVote === -1 ? 'text-red-600 bg-red-50' : 'text-steel-400 hover:text-red-600'
        }`}
        title="Downvote"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  )
}

// Event comments component to be used in event details
export function EventComments({ tripId, dayNumber, eventId }) {
  const [newComment, setNewComment] = useState('')
  const [showComments, setShowComments] = useState(false)
  const queryClient = useQueryClient()

  const { data: comments, isLoading } = useQuery({
    queryKey: ['comments', tripId, dayNumber, eventId],
    queryFn: () => tripService.getComments(tripId, dayNumber, eventId),
    enabled: showComments,
  })

  const addMutation = useMutation({
    mutationFn: (text) => tripService.addComment(tripId, dayNumber, eventId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', tripId, dayNumber, eventId] })
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      setNewComment('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (commentId) => tripService.deleteComment(tripId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', tripId, dayNumber, eventId] })
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newComment.trim()) {
      addMutation.mutate(newComment.trim())
    }
  }

  return (
    <div className="mt-2">
      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center gap-1 text-sm text-steel-500 hover:text-steel-700"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <span>{showComments ? 'Hide' : 'Show'} Comments</span>
      </button>

      {showComments && (
        <div className="mt-3 space-y-3">
          {isLoading ? (
            <div className="text-sm text-steel-500">Loading comments...</div>
          ) : comments?.length === 0 ? (
            <div className="text-sm text-steel-500">No comments yet</div>
          ) : (
            <div className="space-y-2">
              {comments?.map((comment) => (
                <div key={comment.id} className="flex gap-2 bg-pearl-100 rounded-lg p-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-midnight-900">{comment.userName}</span>
                      <span className="text-xs text-steel-500">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-steel-700 mt-1">{comment.text}</p>
                  </div>
                  <button
                    onClick={() => deleteMutation.mutate(comment.id)}
                    className="text-steel-400 hover:text-red-500"
                    title="Delete comment"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Comment Form */}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-1.5 text-sm border border-steel-300 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!newComment.trim() || addMutation.isPending}
              className="px-3 py-1.5 bg-midnight-900 text-pearl-100 text-sm rounded-lg hover:bg-midnight-700 disabled:opacity-50"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
