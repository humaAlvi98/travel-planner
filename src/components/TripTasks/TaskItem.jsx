import { useState } from 'react'

const statusConfig = {
  pending: {
    color: 'text-steel-400',
    bgColor: 'bg-steel-100',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" strokeWidth={2} />
      </svg>
    )
  },
  'in-progress': {
    color: 'text-sapphire-500',
    bgColor: 'bg-steel-100',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  done: {
    color: 'text-green-500',
    bgColor: 'bg-green-100',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    )
  }
}

const categoryColors = {
  booking: 'bg-steel-100 text-purple-700',
  research: 'bg-steel-100 text-sapphire-600',
  packing: 'bg-green-100 text-green-700',
  other: 'bg-steel-100 text-steel-700'
}

const categoryIcons = {
  booking: '🎫',
  research: '🔍',
  packing: '🧳',
  other: '📋'
}

export default function TaskItem({
  task,
  collaborators = [],
  onStatusChange,
  onAssign,
  onDelete,
  currentUserId
}) {
  const [showAssignDropdown, setShowAssignDropdown] = useState(false)

  const status = statusConfig[task.status] || statusConfig.pending
  const categoryColor = categoryColors[task.category] || categoryColors.other
  const categoryIcon = categoryIcons[task.category] || categoryIcons.other

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const cycleStatus = () => {
    const statusOrder = ['pending', 'in-progress', 'done']
    const currentIndex = statusOrder.indexOf(task.status)
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length]
    onStatusChange?.(task.id, nextStatus)
  }

  const handleAssign = (userId, userName) => {
    onAssign?.(task.id, userId, userName)
    setShowAssignDropdown(false)
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
  const isAssignedToMe = task.assignedTo?.userId === currentUserId

  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-xl transition-all ${
        task.status === 'done'
          ? 'bg-pearl-100 opacity-75'
          : isAssignedToMe
            ? 'bg-sapphire-50/50 border border-steel-100'
            : 'bg-white border border-steel-100 hover:border-steel-200'
      }`}
    >
      {/* Status Toggle */}
      <button
        onClick={cycleStatus}
        className={`flex-shrink-0 ${status.color} hover:scale-110 transition-transform`}
        title={`Status: ${task.status}`}
      >
        {status.icon}
      </button>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`font-medium text-midnight-900 ${
              task.status === 'done' ? 'line-through text-steel-500' : ''
            }`}
          >
            {task.title}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColor}`}>
            {categoryIcon} {task.category}
          </span>
        </div>

        {/* Due Date */}
        {task.dueDate && (
          <div
            className={`text-xs mt-1 ${
              isOverdue ? 'text-red-500 font-medium' : 'text-steel-500'
            }`}
          >
            {isOverdue && '⚠️ '} Due: {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>

      {/* Assignee */}
      <div className="relative">
        <button
          onClick={() => setShowAssignDropdown(!showAssignDropdown)}
          className="flex items-center gap-2 hover:bg-steel-100 rounded-lg p-1 transition-colors"
        >
          {task.assignedTo ? (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-steel-600 flex items-center justify-center text-xs font-medium text-white">
                {getInitials(task.assignedTo.name)}
              </div>
              <span className="text-sm text-steel-600 hidden sm:inline">
                {task.assignedTo.name.split(' ')[0]}
              </span>
            </div>
          ) : (
            <div className="w-7 h-7 rounded-full bg-steel-200 flex items-center justify-center text-steel-400 border-2 border-dashed border-steel-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          )}
        </button>

        {/* Assign Dropdown */}
        {showAssignDropdown && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowAssignDropdown(false)}
            />
            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-steel-200 py-1 z-20">
              <div className="px-3 py-2 text-xs font-medium text-steel-500 uppercase">
                Assign to
              </div>
              {collaborators.map((collab) => (
                <button
                  key={collab.userId}
                  onClick={() => handleAssign(collab.userId, collab.name)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-pearl-100 text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-steel-600 flex items-center justify-center text-xs font-medium text-white">
                    {getInitials(collab.name)}
                  </div>
                  <span className="text-sm text-steel-700">{collab.name}</span>
                  {task.assignedTo?.userId === collab.userId && (
                    <svg className="w-4 h-4 text-steel-700 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
              {task.assignedTo && (
                <>
                  <div className="border-t border-steel-100 my-1" />
                  <button
                    onClick={() => handleAssign(null, null)}
                    className="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                  >
                    Unassign
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Delete Button */}
      <button
        onClick={() => onDelete?.(task.id)}
        className="opacity-0 group-hover:opacity-100 p-1.5 text-steel-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  )
}
