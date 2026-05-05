import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Link } from 'react-router-dom'
import { billingService, settingsService } from '../services/api'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'subscription', label: 'Subscription' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'connected', label: 'Connected Apps' },
]

const TAB_ICONS = {
  profile: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  subscription: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
  notifications: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  privacy: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  preferences: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  connected: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  ),
}

export default function Settings() {
  const { user } = useAuth()
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('profile')
  const [saving, setSaving] = useState(false)

  // Profile state
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: '',
    location: '',
    website: '',
    travelStyle: 'adventurer',
  })

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailTripReminders: true,
    emailWeeklyDigest: false,
    emailCollaboratorUpdates: true,
    pushTripReminders: true,
    pushNewFeatures: false,
    pushCollaboratorUpdates: true,
  })

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showTripsPublicly: false,
    allowCollaborationInvites: true,
    shareAnalytics: true,
  })

  // Preferences
  const [preferences, setPreferences] = useState({
    currency: 'USD',
    distanceUnit: 'miles',
    dateFormat: 'MM/DD/YYYY',
    language: 'en',
    theme: 'light',
  })

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const data = await settingsService.get()
      if (data.profile) setProfile(prev => ({ ...prev, ...data.profile }))
      if (data.notifications) setNotifications(prev => ({ ...prev, ...data.notifications }))
      if (data.privacy) setPrivacy(prev => ({ ...prev, ...data.privacy }))
      if (data.preferences) setPreferences(prev => ({ ...prev, ...data.preferences }))
    } catch {
      // Settings not saved yet — use defaults
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await settingsService.update({ profile, notifications, privacy, preferences })
      toast.success('Settings saved successfully!')
    } catch {
      toast.error('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const travelStyles = [
    { id: 'adventurer', label: 'Adventurer', desc: 'Off the beaten path', icon: '🏔️' },
    { id: 'relaxed', label: 'Relaxed', desc: 'Take it easy', icon: '🏖️' },
    { id: 'cultural', label: 'Culture Explorer', desc: 'Museums & history', icon: '🏛️' },
    { id: 'foodie', label: 'Foodie', desc: 'Culinary experiences', icon: '🍽️' },
    { id: 'luxury', label: 'Luxury', desc: 'Premium experiences', icon: '✨' },
    { id: 'budget', label: 'Budget', desc: 'Smart spending', icon: '💰' },
  ]

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Header */}
      <div className="mb-4">
        <h1 className="font-display text-xl font-semibold text-midnight-900">Settings</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="bg-white rounded-xl border border-steel-200 p-1.5 space-y-0.5 sticky top-20">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-sapphire-50 text-steel-700 font-medium'
                    : 'text-steel-600 hover:bg-pearl-100'
                }`}
              >
                {TAB_ICONS[tab.id]}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
              <div className="px-6 py-3 border-b border-steel-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-midnight-900">Profile Information</h2>
                <Link
                  to={`/profile/${user?.id || 'me'}`}
                  className="flex items-center gap-1.5 text-sm text-steel-700 hover:text-midnight-800 font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View public profile
                </Link>
              </div>

              <div className="p-6 space-y-4">
                {/* Avatar & Name/Email row */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-steel-100 text-steel-500 text-xl font-semibold flex items-center justify-center flex-shrink-0">
                    {profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'}
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-steel-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-steel-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={profile.email}
                        readOnly
                        className="w-full px-3 py-2 border border-steel-200 rounded-lg bg-steel-50 text-steel-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Location & Website */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="e.g., San Francisco, CA"
                      className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1">Website</label>
                    <input
                      type="url"
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      placeholder="https://yourwebsite.com"
                      className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1">Bio</label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={2}
                    className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400 resize-none"
                  />
                </div>

                {/* Travel Style */}
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-2">Travel Style</label>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {travelStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setProfile({ ...profile, travelStyle: style.id })}
                        className={`p-2 rounded-lg border text-center transition-all ${
                          profile.travelStyle === style.id
                            ? 'border-sapphire-400 bg-sapphire-50'
                            : 'border-steel-200 hover:border-steel-300'
                        }`}
                      >
                        <div className="text-lg">{style.icon}</div>
                        <div className="text-xs font-medium text-steel-700 mt-0.5">{style.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subscription Tab */}
          {activeTab === 'subscription' && (
            <SubscriptionTab user={user} toast={toast} />
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
              <div className="px-6 py-3 border-b border-steel-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-midnight-900">Notification Preferences</h2>
                <Link
                  to="/notifications"
                  className="text-sm text-steel-700 hover:text-midnight-800 font-medium"
                >
                  View all notifications
                </Link>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email Notifications */}
                  <div>
                    <h3 className="font-medium text-midnight-900 mb-3 text-sm uppercase tracking-wide">Email</h3>
                    <div className="space-y-2">
                      <ToggleSetting
                        label="Trip Reminders"
                        checked={notifications.emailTripReminders}
                        onChange={(checked) => setNotifications({ ...notifications, emailTripReminders: checked })}
                      />
                      <ToggleSetting
                        label="Weekly Digest"
                        checked={notifications.emailWeeklyDigest}
                        onChange={(checked) => setNotifications({ ...notifications, emailWeeklyDigest: checked })}
                      />
                      <ToggleSetting
                        label="Collaborator Updates"
                        checked={notifications.emailCollaboratorUpdates}
                        onChange={(checked) => setNotifications({ ...notifications, emailCollaboratorUpdates: checked })}
                      />
                    </div>
                  </div>

                  {/* Push Notifications */}
                  <div>
                    <h3 className="font-medium text-midnight-900 mb-3 text-sm uppercase tracking-wide">Push</h3>
                    <div className="space-y-2">
                      <ToggleSetting
                        label="Trip Reminders"
                        checked={notifications.pushTripReminders}
                        onChange={(checked) => setNotifications({ ...notifications, pushTripReminders: checked })}
                      />
                      <ToggleSetting
                        label="New Features"
                        checked={notifications.pushNewFeatures}
                        onChange={(checked) => setNotifications({ ...notifications, pushNewFeatures: checked })}
                      />
                      <ToggleSetting
                        label="Collaborator Updates"
                        checked={notifications.pushCollaboratorUpdates}
                        onChange={(checked) => setNotifications({ ...notifications, pushCollaboratorUpdates: checked })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
              <div className="px-6 py-3 border-b border-steel-100">
                <h2 className="text-lg font-semibold text-midnight-900">Privacy & Security</h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Profile Visibility */}
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-2">Profile Visibility</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'public', label: 'Public' },
                      { id: 'friends', label: 'Friends Only' },
                      { id: 'private', label: 'Private' },
                    ].map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setPrivacy({ ...privacy, profileVisibility: option.id })}
                        className={`flex-1 px-4 py-2 rounded-lg border font-medium transition-all ${
                          privacy.profileVisibility === option.id
                            ? 'border-sapphire-400 bg-sapphire-50 text-steel-700'
                            : 'border-steel-200 text-steel-600 hover:border-steel-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Other Privacy Settings */}
                <div className="space-y-2">
                  <ToggleSetting
                    label="Show Trips Publicly"
                    checked={privacy.showTripsPublicly}
                    onChange={(checked) => setPrivacy({ ...privacy, showTripsPublicly: checked })}
                  />
                  <ToggleSetting
                    label="Allow Collaboration Invites"
                    checked={privacy.allowCollaborationInvites}
                    onChange={(checked) => setPrivacy({ ...privacy, allowCollaborationInvites: checked })}
                  />
                  <ToggleSetting
                    label="Share Anonymous Analytics"
                    checked={privacy.shareAnalytics}
                    onChange={(checked) => setPrivacy({ ...privacy, shareAnalytics: checked })}
                  />
                </div>

                {/* Danger Zone */}
                <div className="pt-4 border-t border-steel-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-steel-700">Account Actions</span>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-lg hover:bg-pearl-100 transition-colors">
                        Download Data
                      </button>
                      <button className="px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
              <div className="px-6 py-3 border-b border-steel-100">
                <h2 className="text-lg font-semibold text-midnight-900">App Preferences</h2>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Currency</label>
                    <select
                      value={preferences.currency}
                      onChange={(e) => setPreferences({ ...preferences, currency: e.target.value })}
                      className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>

                  {/* Date Format */}
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Date Format</label>
                    <select
                      value={preferences.dateFormat}
                      onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                      className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  {/* Language */}
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Language</label>
                    <select
                      value={preferences.language}
                      onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                      className="w-full px-3 py-2 border border-steel-200 rounded-lg focus:ring-2 focus:ring-sapphire-400 focus:border-sapphire-400"
                    >
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="fr">Français</option>
                      <option value="de">Deutsch</option>
                      <option value="ja">日本語</option>
                    </select>
                  </div>

                  {/* Distance Unit */}
                  <div>
                    <label className="block text-sm font-medium text-steel-700 mb-1.5">Distance Unit</label>
                    <div className="flex gap-2">
                      {['miles', 'km'].map((unit) => (
                        <button
                          key={unit}
                          onClick={() => setPreferences({ ...preferences, distanceUnit: unit })}
                          className={`flex-1 px-4 py-2 rounded-lg border font-medium capitalize transition-all ${
                            preferences.distanceUnit === unit
                              ? 'border-sapphire-400 bg-sapphire-50 text-steel-700'
                              : 'border-steel-200 text-steel-600 hover:border-steel-300'
                          }`}
                        >
                          {unit === 'km' ? 'Kilometers' : 'Miles'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Theme */}
                <div>
                  <label className="block text-sm font-medium text-steel-700 mb-1.5">Theme</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'light', label: 'Light' },
                      { id: 'dark', label: 'Dark' },
                      { id: 'system', label: 'System' },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setPreferences({ ...preferences, theme: theme.id })}
                        className={`flex-1 px-4 py-2 rounded-lg border font-medium transition-all ${
                          preferences.theme === theme.id
                            ? 'border-sapphire-400 bg-sapphire-50 text-steel-700'
                            : 'border-steel-200 text-steel-600 hover:border-steel-300'
                        }`}
                      >
                        {theme.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Connected Apps Tab */}
          {activeTab === 'connected' && (
            <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
              <div className="px-6 py-3 border-b border-steel-100">
                <h2 className="text-lg font-semibold text-midnight-900">Connected Apps</h2>
              </div>

              <div className="p-4 space-y-2">
                {[
                  { name: 'Google Calendar', desc: 'Sync trip events', connected: true },
                  { name: 'Apple Calendar', desc: 'Sync with iCal', connected: false },
                  { name: 'Spotify', desc: 'Travel playlists', connected: false },
                  { name: 'TripAdvisor', desc: 'Import places', connected: true },
                ].map((app) => (
                  <div
                    key={app.name}
                    className="flex items-center justify-between p-3 border border-steel-200 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-midnight-900">{app.name}</div>
                      <div className="text-xs text-steel-500">{app.desc}</div>
                    </div>
                    {app.connected ? (
                      <button className="px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                        Disconnect
                      </button>
                    ) : (
                      <button className="px-3 py-1.5 text-sm bg-midnight-900 text-pearl-100 rounded-lg hover:bg-midnight-800 transition-colors">
                        Connect
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-midnight-900 text-pearl-100 rounded-lg font-medium hover:bg-midnight-800 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Toggle Setting Component
function ToggleSetting({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-steel-700">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors ${
          checked ? 'bg-steel-700' : 'bg-steel-300'
        }`}
      >
        <div
          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )
}

// Subscription Tab Component
function SubscriptionTab({ user, toast }) {
  const [loading, setLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  const isPremium = user?.isPremium
  const premiumUntil = user?.premiumUntil ? new Date(user.premiumUntil) : null
  const premiumTrips = user?.premiumTrips || []

  const handleManageBilling = async () => {
    setLoading(true)
    try {
      const { portal_url } = await billingService.createPortalSession()
      window.location.href = portal_url
    } catch (err) {
      console.error('Portal error:', err)
      toast.error('Unable to open billing portal. Please try again.')
      setLoading(false)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You\'ll keep premium access until the end of your billing period.')) {
      return
    }
    setCancelLoading(true)
    try {
      await billingService.cancelSubscription()
      toast.success('Your subscription has been cancelled. You\'ll keep premium access until the end of your billing period.')
    } catch (err) {
      console.error('Cancel error:', err)
      toast.error('Unable to cancel subscription. Please try again.')
    } finally {
      setCancelLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Current Plan */}
      <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
        <div className="px-6 py-3 border-b border-steel-100">
          <h2 className="text-lg font-semibold text-midnight-900">Your Plan</h2>
        </div>

        <div className="p-6">
          {isPremium ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sapphire-400 to-yellow-500 flex items-center justify-center text-2xl">
                  ✨
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-midnight-900">Premium</span>
                    <span className="text-xs bg-sapphire-500 text-white px-2 py-0.5 rounded-full font-medium">
                      ACTIVE
                    </span>
                  </div>
                  {premiumUntil && (
                    <p className="text-sm text-steel-500">
                      Renews on {premiumUntil.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-pearl-100 rounded-lg p-4">
                <h4 className="text-sm font-medium text-steel-700 mb-2">Your benefits:</h4>
                <ul className="text-sm text-steel-600 space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Invite unlimited collaborators
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Group voting on activities
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Shared notes & task assignments
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> See who's confirmed vs pending
                  </li>
                </ul>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleManageBilling}
                  disabled={loading}
                  className="px-4 py-2 bg-midnight-900 text-white rounded-lg text-sm font-medium hover:bg-midnight-800 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Opening...' : 'Manage Billing'}
                </button>
                <button
                  onClick={handleCancelSubscription}
                  disabled={cancelLoading}
                  className="px-4 py-2 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {cancelLoading ? 'Cancelling...' : 'Cancel Subscription'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-steel-100 flex items-center justify-center text-2xl">
                  📋
                </div>
                <div>
                  <span className="text-lg font-semibold text-midnight-900">Free Plan</span>
                  <p className="text-sm text-steel-500">Solo trip planning only</p>
                </div>
              </div>

              <div className="bg-sapphire-50 rounded-lg p-4 border border-sapphire-200">
                <h4 className="text-sm font-semibold text-midnight-900 mb-2">Upgrade to Premium</h4>
                <p className="text-sm text-steel-600 mb-3">
                  Invite friends and family to collaborate on your trips together.
                </p>
                <div className="flex items-center gap-4">
                  <Link
                    to="/saved"
                    className="px-4 py-2 bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-sapphire-600 transition-all"
                  >
                    Upgrade Now
                  </Link>
                  <span className="text-sm text-steel-500">Starting at $5/month</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Single-Trip Purchases */}
      {premiumTrips.length > 0 && (
        <div className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
          <div className="px-6 py-3 border-b border-steel-100">
            <h2 className="text-lg font-semibold text-midnight-900">Single-Trip Purchases</h2>
          </div>
          <div className="p-4">
            <p className="text-sm text-steel-600 mb-3">
              You have collaboration access to {premiumTrips.length} trip{premiumTrips.length !== 1 ? 's' : ''} (one-time purchases):
            </p>
            <div className="space-y-2">
              {premiumTrips.map((tripId) => (
                <Link
                  key={tripId}
                  to={`/trip/${tripId}`}
                  className="block p-3 bg-pearl-100 rounded-lg hover:bg-steel-100 transition-colors"
                >
                  <span className="text-sm font-medium text-steel-700">Trip #{tripId.slice(-6)}</span>
                  <span className="text-xs text-steel-500 ml-2">→ View trip</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Payment History Link */}
      {isPremium && (
        <div className="text-center">
          <button
            onClick={handleManageBilling}
            className="text-sm text-steel-500 hover:text-steel-700"
          >
            View payment history & invoices →
          </button>
        </div>
      )}
    </div>
  )
}
