import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { tripService } from '../services/api'
import InviteCollaboratorModal from './InviteCollaboratorModal'
import { getInitials, getAvatarColorMuted as getAvatarColor } from '../utils/collaborators'

export default function CollaboratorsBar({ tripId, tripName, tripDates, isOwner, onShareClick, onInviteClick }) {
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [hoveredUser, setHoveredUser] = useState(null)

  const { data: collaborators } = useQuery({
    queryKey: ['collaborators', tripId],
    queryFn: () => tripService.getCollaborators(tripId),
    enabled: !!tripId,
  })

  const allCollaborators = [
    collaborators?.owner,
    ...(collaborators?.collaborators || [])
  ].filter(Boolean)

  return (
    <>
      <div className="bg-white border border-steel-200/80 rounded-2xl p-6 mb-6 shadow-sm relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full" style={{ backgroundColor: 'var(--luxury-gold)' }}></div>
          <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full" style={{ backgroundColor: 'var(--luxury-gold)' }}></div>
        </div>

        <div className="relative flex items-center justify-between">
          {/* Trip Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--luxury-charcoal)' }}>{tripName}</h1>
            <p className="text-steel-600 text-sm mt-1 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {tripDates}
            </p>
          </div>

          {/* Collaborators & Actions */}
          <div className="flex items-center gap-4">
            {/* Collaborator Avatars Stack */}
            <div className="flex items-center">
              <div className="flex -space-x-2">
                {allCollaborators.slice(0, 5).map((collab, i) => (
                  <div
                    key={collab.userId}
                    className="relative"
                    style={{ zIndex: 10 - i }}
                    onMouseEnter={() => setHoveredUser(collab.userId)}
                    onMouseLeave={() => setHoveredUser(null)}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-white border-2 border-steel-200/50 cursor-pointer transition-transform hover:scale-110 hover:z-20 shadow-md ${getAvatarColor(collab.role, i)}`}
                    >
                      {getInitials(collab.name)}
                    </div>

                    {/* Tooltip */}
                    {hoveredUser === collab.userId && (
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-30">
                        <div className="bg-midnight-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg">
                          <div className="font-medium">{collab.name}</div>
                          <div className="text-steel-400 capitalize">{collab.role}</div>
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-midnight-900 rotate-45"></div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {allCollaborators.length > 5 && (
                  <div className="w-9 h-9 rounded-full bg-steel-200 flex items-center justify-center text-xs font-semibold text-steel-700 border-2 border-steel-200/50">
                    +{allCollaborators.length - 5}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (onInviteClick) {
                    onInviteClick()
                    return
                  }
                  setShowInviteModal(true)
                }}
                className="px-4 py-2 text-white rounded-xl hover:opacity-90 transition-all text-sm font-semibold flex items-center gap-2 shadow-sm"
                style={{ backgroundColor: 'var(--luxury-gold)' }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Invite
              </button>

              <button
                onClick={onShareClick}
                className="px-4 py-2 bg-steel-100 text-steel-700 rounded-xl hover:bg-steel-200 transition-colors text-sm font-semibold flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      <InviteCollaboratorModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        tripId={tripId}
        collaborators={allCollaborators}
        isOwner={isOwner}
      />
    </>
  )
}
