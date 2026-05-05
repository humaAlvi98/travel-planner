import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { notificationService } from '../services/api'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'trips', label: 'Trips' },
  { id: 'collaborators', label: 'Collaborators' },
  { id: 'updates', label: 'Updates' },
]

export default function Notifications() {
  const toast = useToast()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getAll()
      setNotifications(data)
    } catch {
      toast.error('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true
    if (filter === 'unread') return !n.read
    if (filter === 'trips') return ['trip_reminder', 'trip_update', 'weather_alert'].includes(n.type)
    if (filter === 'collaborators') return n.type === 'collaborator'
    if (filter === 'updates') return ['feature', 'tip_approved'].includes(n.type)
    return true
  })

  const markAsRead = async (id) => {
    try {
      await notificationService.markRead(id)
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ))
    } catch {
      toast.error('Failed to mark as read')
    }
  }

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllRead()
      setNotifications(notifications.map(n => ({ ...n, read: true })))
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Failed to mark all as read')
    }
  }

  const deleteNotification = async (id) => {
    try {
      await notificationService.delete(id)
      setNotifications(notifications.filter(n => n.id !== id))
      toast.success('Notification deleted')
    } catch {
      toast.error('Failed to delete notification')
    }
  }

  const clearAll = async () => {
    try {
      await notificationService.clearAll()
      setNotifications([])
      toast.success('All notifications cleared')
    } catch {
      toast.error('Failed to clear notifications')
    }
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  const groupNotificationsByDate = (notifs) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const lastWeek = new Date(today)
    lastWeek.setDate(lastWeek.getDate() - 7)

    const groups = {
      today: [],
      yesterday: [],
      thisWeek: [],
      older: [],
    }

    notifs.forEach(n => {
      const date = new Date(n.createdAt)
      date.setHours(0, 0, 0, 0)

      if (date >= today) groups.today.push(n)
      else if (date >= yesterday) groups.yesterday.push(n)
      else if (date >= lastWeek) groups.thisWeek.push(n)
      else groups.older.push(n)
    })

    return groups
  }

  const groupedNotifications = groupNotificationsByDate(filteredNotifications)

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-steel-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-display text-xl font-semibold text-midnight-900">Notifications</h1>
          <p className="text-sm text-steel-500">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-3 py-1.5 text-sm text-steel-700 hover:bg-sapphire-50 rounded-lg font-medium transition-colors"
            >
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              className="px-3 py-1.5 text-sm text-steel-600 hover:bg-steel-100 rounded-lg font-medium transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
              filter === f.id
                ? 'bg-midnight-900 text-pearl-100'
                : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
            }`}
          >
            {f.label}
            {f.id === 'unread' && unreadCount > 0 && (
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                filter === f.id ? 'bg-white/20' : 'bg-steel-100 text-steel-700'
              }`}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-steel-200 p-12 text-center">
          <div className="w-20 h-20 bg-steel-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <h3 className="font-display text-xl font-semibold text-midnight-900 mb-2">
            {filter === 'all' ? 'No notifications yet' : 'No notifications match this filter'}
          </h3>
          <p className="text-steel-500 max-w-sm mx-auto">
            {filter === 'all'
              ? "When you have new notifications, they'll appear here."
              : 'Try selecting a different filter to see more notifications.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedNotifications.today.length > 0 && (
            <NotificationGroup title="Today" notifications={groupedNotifications.today} onMarkRead={markAsRead} onDelete={deleteNotification} formatTime={formatTime} />
          )}
          {groupedNotifications.yesterday.length > 0 && (
            <NotificationGroup title="Yesterday" notifications={groupedNotifications.yesterday} onMarkRead={markAsRead} onDelete={deleteNotification} formatTime={formatTime} />
          )}
          {groupedNotifications.thisWeek.length > 0 && (
            <NotificationGroup title="This Week" notifications={groupedNotifications.thisWeek} onMarkRead={markAsRead} onDelete={deleteNotification} formatTime={formatTime} />
          )}
          {groupedNotifications.older.length > 0 && (
            <NotificationGroup title="Older" notifications={groupedNotifications.older} onMarkRead={markAsRead} onDelete={deleteNotification} formatTime={formatTime} />
          )}
        </div>
      )}

      {/* Settings Link */}
      <div className="mt-8 text-center">
        <Link
          to="/settings"
          className="text-steel-700 hover:text-sapphire-600 font-medium"
        >
          Manage notification preferences
        </Link>
      </div>
    </div>
  )
}

function NotificationGroup({ title, notifications, onMarkRead, onDelete, formatTime }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-steel-500 uppercase tracking-wide mb-3">{title}</h2>
      <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden divide-y divide-steel-100">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onMarkRead={onMarkRead}
            onDelete={onDelete}
            formatTime={formatTime}
          />
        ))}
      </div>
    </div>
  )
}

function NotificationItem({ notification, onMarkRead, onDelete, formatTime }) {
  const [showActions, setShowActions] = useState(false)

  const handleClick = () => {
    if (!notification.read) {
      onMarkRead(notification.id)
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'trip_reminder': return 'bg-steel-100'
      case 'collaborator': return 'bg-steel-100'
      case 'trip_update': return 'bg-green-100'
      case 'weather_alert': return 'bg-steel-100'
      case 'feature': return 'bg-indigo-100'
      case 'tip_approved': return 'bg-emerald-100'
      default: return 'bg-steel-100'
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'trip_reminder': return 'T'
      case 'collaborator': return 'C'
      case 'trip_update': return 'U'
      case 'weather_alert': return 'W'
      case 'feature': return 'N'
      case 'tip_approved': return 'A'
      default: return 'i'
    }
  }

  return (
    <div
      className={`relative p-4 hover:bg-pearl-100 transition-colors cursor-pointer ${
        !notification.read ? 'bg-sapphire-50/50' : ''
      }`}
      onClick={handleClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 ${getTypeColor(notification.type)} rounded-xl flex items-center justify-center text-lg font-semibold text-steel-600 flex-shrink-0`}>
          {getTypeIcon(notification.type)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className={`font-medium ${!notification.read ? 'text-midnight-900' : 'text-steel-700'}`}>
                {notification.title}
              </h3>
              <p className="text-sm text-steel-500 mt-0.5 line-clamp-2">{notification.message}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-steel-400">{formatTime(notification.createdAt)}</span>
              {!notification.read && (
                <span className="w-2 h-2 bg-steel-700 rounded-full" />
              )}
            </div>
          </div>

          {/* Trip Link */}
          {notification.tripId && (
            <Link
              to={`/trip/${notification.tripId}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 mt-2 text-sm text-steel-700 hover:text-sapphire-600 font-medium"
            >
              View trip
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>
      </div>

      {/* Hover Actions */}
      {showActions && (
        <div className="absolute right-4 top-4 flex items-center gap-1 bg-white shadow-lg rounded-lg p-1 border border-steel-200">
          {!notification.read && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onMarkRead(notification.id)
              }}
              className="p-2 text-steel-500 hover:text-steel-700 hover:bg-sapphire-50 rounded-lg transition-colors"
              title="Mark as read"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(notification.id)
            }}
            className="p-2 text-steel-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
