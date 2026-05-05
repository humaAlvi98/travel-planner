import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:2102/api'
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'

const demoDelay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))
const makeId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const createDemoTrip = (input = {}) => {
  const startDate = input.startDate || '2026-04-05'
  const endDate = input.endDate || '2026-04-09'
  const city = input.city || input.arrivalCity || 'Paris'
  return {
    id: makeId('trip'),
    userId: 'demo_user_1',
    name: input.name || `${city} Getaway`,
    city,
    cities: input.cities || [{ city }],
    startDate,
    endDate,
    vibe: input.vibe || 'culture',
    tripNotes: input.tripNotes || '',
    travelers: input.travelers || 'You + 2 friends',
    occasion: input.occasion || 'vacation',
    itinerary: [
      {
        dayNumber: 1,
        date: startDate,
        city,
        events: [
          { id: makeId('evt'), name: 'Arrival & Hotel Check-in', startTime: '14:00', endTime: '15:30', category: 'Travel' },
          { id: makeId('evt'), name: 'Sunset Walk', startTime: '18:00', endTime: '19:30', category: 'Attractions' },
        ],
      },
      {
        dayNumber: 2,
        date: startDate,
        city,
        events: [
          { id: makeId('evt'), name: 'City Highlights Tour', startTime: '10:00', endTime: '13:00', category: 'Culture' },
        ],
      },
    ],
  }
}

const DEMO_DB = {
  user: {
    id: 'demo_user_1',
    email: 'test@example.com',
    name: 'Demo Traveler',
    role: 'user',
    isPremium: false,
    premiumUntil: null,
    premiumTrips: [],
  },
  token: 'demo_access_token_v1',
  settings: {
    profile: { bio: 'Frequent traveler', location: 'Lahore', website: '' },
    notifications: {},
    privacy: {},
    preferences: {},
  },
  trips: [createDemoTrip({ id: 'trip_demo_access_1', name: 'Paris Spring Escape', city: 'Paris' })],
  collaboratorsByTrip: {},
}

const DEMO_AUTH = {
  users: {
    'test@example.com': {
      id: 'demo_user_1',
      email: 'test@example.com',
      password: 'Mind@123',
      name: 'Demo Traveler',
      verified: true,
      role: 'user',
      isPremium: false,
      premiumUntil: null,
      premiumTrips: [],
    },
  },
  pendingCodes: {},
  session: {
    active: false,
    email: null,
  },
}

const DEMO_SESSION_KEY = 'vp_demo_session'
const DEMO_USERS_KEY = 'vp_demo_users'

function persistDemoSession() {
  if (typeof window === 'undefined') return
  if (DEMO_AUTH.session.active && DEMO_AUTH.session.email) {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(DEMO_AUTH.session))
  } else {
    localStorage.removeItem(DEMO_SESSION_KEY)
  }
}

function restoreDemoSession() {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (parsed?.active && parsed?.email) {
      DEMO_AUTH.session.active = true
      DEMO_AUTH.session.email = String(parsed.email).toLowerCase()
    }
  } catch {
    // Ignore corrupted demo session
  }
}

function persistDemoUsers() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(DEMO_AUTH.users))
  } catch {
    // Ignore storage failures in demo mode
  }
}

function restoreDemoUsers() {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(DEMO_USERS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      DEMO_AUTH.users = { ...DEMO_AUTH.users, ...parsed }
    }
  } catch {
    // Ignore corrupted demo users data
  }
}

if (DEMO_MODE) {
  restoreDemoUsers()
  restoreDemoSession()
}

function getDemoSessionUser() {
  if (!DEMO_AUTH.session.active || !DEMO_AUTH.session.email) return null
  const u = DEMO_AUTH.users[DEMO_AUTH.session.email]
  if (!u) return null
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role || 'user',
    isPremium: !!u.isPremium,
    premiumUntil: u.premiumUntil || null,
    premiumTrips: u.premiumTrips || [],
  }
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// In-memory token storage (never persisted to localStorage)
let _accessToken = null
let _isRefreshing = false
let _refreshQueue = []
let _apiErrorHandler = null

export function setAccessToken(token) {
  _accessToken = token
}

export function getAccessToken() {
  return _accessToken
}

export function setApiErrorHandler(handler) {
  _apiErrorHandler = handler
}

api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`
  }
  return config
})

// Auto-unwrap API envelope: { data, error, message } -> data
api.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'data' in response.data && 'error' in response.data) {
      response.data = response.data.data
    }
    return response
  },
  (error) => {
    if (error.response?.data && typeof error.response.data === 'object' && 'message' in error.response.data) {
      error.message = error.response.data.message
    }
    // Call global error handler if set (for toast notifications)
    if (_apiErrorHandler && error.response?.status !== 401) {
      _apiErrorHandler(error)
    }
    return Promise.reject(error)
  }
)

// 401 response interceptor: attempt silent refresh before failing
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      if (_isRefreshing) {
        return new Promise((resolve, reject) => {
          _refreshQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      _isRefreshing = true

      try {
        const { data } = await api.post('/auth/refresh')
        const newToken = data.token
        setAccessToken(newToken)

        _refreshQueue.forEach(({ resolve }) => resolve(newToken))
        _refreshQueue = []

        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        _refreshQueue.forEach(({ reject }) => reject(refreshError))
        _refreshQueue = []
        setAccessToken(null)
        return Promise.reject(refreshError)
      } finally {
        _isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export const authService = {
  login: async (email, password) => {
    if (DEMO_MODE) {
      await demoDelay()
      const normalizedEmail = (email || '').trim().toLowerCase()
      const demoUser = DEMO_AUTH.users[normalizedEmail]
      if (!demoUser || demoUser.password !== password) {
        const invalidCredsError = new Error('Invalid credentials')
        invalidCredsError.response = { status: 401, data: { detail: 'Invalid credentials' } }
        throw invalidCredsError
      }
      if (!demoUser.verified) {
        const verifyError = new Error('Please verify your email')
        verifyError.response = { status: 403, data: { detail: 'Please verify your email before logging in.' } }
        throw verifyError
      }
      DEMO_AUTH.session.active = true
      DEMO_AUTH.session.email = normalizedEmail
      persistDemoSession()
      return {
        token: DEMO_DB.token,
        user: getDemoSessionUser(),
      }
    }
    const { data } = await api.post('/auth/login', { email, password })
    return data
  },
  register: async (email, password, name) => {
    if (DEMO_MODE) {
      await demoDelay()
      const normalizedEmail = (email || '').trim().toLowerCase()
      if (DEMO_AUTH.users[normalizedEmail]) {
        const existsError = new Error('Email already registered')
        existsError.response = { status: 400, data: { detail: 'This email is already registered.' } }
        throw existsError
      }
      DEMO_AUTH.users[normalizedEmail] = {
        id: makeId('demo_user'),
        email: normalizedEmail,
        password,
        name: name || 'New Demo User',
        verified: false,
        role: 'user',
        isPremium: false,
        premiumUntil: null,
        premiumTrips: [],
      }
      persistDemoUsers()
      DEMO_AUTH.pendingCodes[normalizedEmail] = '123456'
      return {
        message: 'Registration successful. Verification email sent.',
        email: normalizedEmail,
        requiresVerification: true,
        demoVerificationCode: '123456',
      }
    }
    const { data } = await api.post('/auth/register', { email, password, name })
    return data
  },
  getProfile: async () => {
    if (DEMO_MODE) {
      await demoDelay(200)
      const user = getDemoSessionUser()
      if (!user) {
        const unauthorizedError = new Error('Not authenticated')
        unauthorizedError.response = { status: 401, data: { detail: 'Not authenticated' } }
        throw unauthorizedError
      }
      return user
    }
    const { data } = await api.get('/auth/me')
    return data
  },
  refresh: async () => {
    if (DEMO_MODE) {
      await demoDelay(150)
      if (!DEMO_AUTH.session.active) {
        const unauthorizedError = new Error('No active session')
        unauthorizedError.response = { status: 401, data: { detail: 'No active session' } }
        throw unauthorizedError
      }
      return { token: DEMO_DB.token }
    }
    const { data } = await api.post('/auth/refresh')
    return data
  },
  logout: async () => {
    if (DEMO_MODE) {
      await demoDelay(100)
      DEMO_AUTH.session.active = false
      DEMO_AUTH.session.email = null
      persistDemoSession()
      return
    }
    try {
      await api.post('/auth/logout')
    } catch {
      // Logout should succeed client-side regardless
    }
  },
  verifyEmail: async (email, code) => {
    if (DEMO_MODE) {
      await demoDelay()
      const normalizedEmail = (email || '').trim().toLowerCase()
      const demoUser = DEMO_AUTH.users[normalizedEmail]
      const expectedCode = DEMO_AUTH.pendingCodes[normalizedEmail] || '123456'
      if (!demoUser) {
        const notFoundError = new Error('User not found')
        notFoundError.response = { status: 404, data: { error: 'User not found' } }
        throw notFoundError
      }
      if (String(code) !== String(expectedCode)) {
        const invalidCodeError = new Error('Invalid verification code')
        invalidCodeError.response = { status: 400, data: { error: 'Invalid verification code' } }
        throw invalidCodeError
      }
      demoUser.verified = true
      persistDemoUsers()
      delete DEMO_AUTH.pendingCodes[normalizedEmail]
      DEMO_AUTH.session.active = true
      DEMO_AUTH.session.email = normalizedEmail
      persistDemoSession()
      return {
        message: 'Email verified successfully.',
        token: DEMO_DB.token,
        user: getDemoSessionUser(),
      }
    }
    const { data } = await api.post('/auth/verify-email', { email, code })
    return data
  },
  resendVerification: async (email) => {
    if (DEMO_MODE) {
      await demoDelay(200)
      const normalizedEmail = (email || '').trim().toLowerCase()
      DEMO_AUTH.pendingCodes[normalizedEmail] = '123456'
      return { message: `Verification email resent to ${normalizedEmail}`, demoVerificationCode: '123456' }
    }
    const { data } = await api.post('/auth/resend-verification', { email })
    return data
  },
  forgotPassword: async (email) => {
    if (DEMO_MODE) {
      await demoDelay()
      return { message: 'Password reset code sent.', demoResetCode: '654321' }
    }
    const { data } = await api.post('/auth/forgot-password', { email })
    return data
  },
  verifyResetCode: async (email, code) => {
    if (DEMO_MODE) {
      await demoDelay(200)
      return { valid: true, message: 'Reset code verified.' }
    }
    const { data } = await api.post('/auth/verify-reset-code', { email, code })
    return data
  },
  resetPassword: async (email, code, newPassword) => {
    if (DEMO_MODE) {
      await demoDelay()
      return { message: 'Password reset successful.' }
    }
    const { data } = await api.post('/auth/reset-password', { email, code, new_password: newPassword })
    return data
  },
}

export const activityService = {
  search: async (city, category = null) => {
    if (DEMO_MODE) {
      await demoDelay(250)
      return [
        { id: makeId('act'), name: `${city} Old Town Walk`, category: category || 'Attractions', rating: 4.7, address: `${city} Center` },
        { id: makeId('act'), name: `${city} Food Market`, category: 'Food', rating: 4.8, address: `${city} Market District` },
      ]
    }
    const params = { city }
    if (category) params.category = category
    const { data } = await api.get('/activities', { params })
    return data
  },
  getById: async (id) => {
    const { data } = await api.get(`/activities/${id}`)
    return data
  },
  getSocialMentions: async (city) => {
    const { data } = await api.get(`/activities/${city}/social`)
    return data
  },
  autocomplete: async (query) => {
    if (DEMO_MODE) {
      await demoDelay(120)
      return [
        { place_id: makeId('plc'), description: `${query}, France`, main_text: query, secondary_text: 'France' },
        { place_id: makeId('plc'), description: `${query}, Italy`, main_text: query, secondary_text: 'Italy' },
      ]
    }
    const { data } = await api.get('/activities/places/autocomplete', { params: { query } })
    return data
  },
}

export const recommendationService = {
  getItinerary: async (city, days, interests) => {
    const { data } = await api.post('/recommendations/itinerary', { city, days, interests })
    return data
  },
  getSuggestions: async (city, preferences) => {
    const { data } = await api.post('/recommendations/suggest', { city, preferences })
    return data
  },
}

export const tripService = {
  getAll: async () => {
    if (DEMO_MODE) {
      await demoDelay(250)
      return [...DEMO_DB.trips]
    }
    const { data } = await api.get('/trips')
    return data
  },
  getById: async (id) => {
    if (DEMO_MODE) {
      await demoDelay(250)
      return DEMO_DB.trips.find((t) => t.id === id) || null
    }
    const { data } = await api.get(`/trips/${id}`)
    return data
  },
  create: async (trip) => {
    if (DEMO_MODE) {
      await demoDelay(400)
      const newTrip = createDemoTrip(trip)
      DEMO_DB.trips = [newTrip, ...DEMO_DB.trips]
      return newTrip
    }
    const { data } = await api.post('/trips', trip)
    return data
  },
  plan: async (tripData) => {
    const { data } = await api.post('/trips/plan', tripData)
    return data
  },
  planWithVibes: async (tripData) => {
    const { data } = await api.post('/trips/plan-vibe', tripData)
    return data
  },
  planMultiCity: async (tripData) => {
    if (DEMO_MODE) {
      await demoDelay(500)
      const firstCity = tripData?.cities?.[0]?.city || 'Paris'
      const newTrip = createDemoTrip({
        ...tripData,
        city: firstCity,
        name: tripData.name || `${firstCity} Multi-City Tour`,
      })
      DEMO_DB.trips = [newTrip, ...DEMO_DB.trips]
      return newTrip
    }
    const { data } = await api.post('/trips/plan-multi-city', tripData)
    return data
  },
  update: async (id, trip) => {
    if (DEMO_MODE) {
      await demoDelay(250)
      DEMO_DB.trips = DEMO_DB.trips.map((t) => (t.id === id ? { ...t, ...trip } : t))
      return DEMO_DB.trips.find((t) => t.id === id) || null
    }
    const { data } = await api.put(`/trips/${id}`, trip)
    return data
  },
  delete: async (id) => {
    if (DEMO_MODE) {
      await demoDelay(200)
      DEMO_DB.trips = DEMO_DB.trips.filter((t) => t.id !== id)
      return { message: 'Trip deleted' }
    }
    const { data } = await api.delete(`/trips/${id}`)
    return data
  },
  addEvent: async (tripId, dayNumber, event) => {
    if (DEMO_MODE) {
      await demoDelay(220)
      DEMO_DB.trips = DEMO_DB.trips.map((trip) => {
        if (trip.id !== tripId) return trip
        const itinerary = [...(trip.itinerary || [])]
        const dayIndex = itinerary.findIndex((d) => d.dayNumber === dayNumber)
        const eventWithId = { id: makeId('evt'), ...event }
        if (dayIndex >= 0) {
          itinerary[dayIndex] = {
            ...itinerary[dayIndex],
            events: [...(itinerary[dayIndex].events || []), eventWithId],
          }
        } else {
          itinerary.push({ dayNumber, date: trip.startDate, city: trip.city, events: [eventWithId] })
        }
        return { ...trip, itinerary }
      })
      return { message: 'Event added' }
    }
    const { data } = await api.post(`/trips/${tripId}/days/${dayNumber}/events`, event)
    return data
  },
  updateEvent: async (tripId, dayNumber, eventId, event) => {
    const { data } = await api.put(`/trips/${tripId}/days/${dayNumber}/events/${eventId}`, event)
    return data
  },
  deleteEvent: async (tripId, dayNumber, eventId) => {
    if (DEMO_MODE) {
      await demoDelay(180)
      DEMO_DB.trips = DEMO_DB.trips.map((trip) => {
        if (trip.id !== tripId) return trip
        return {
          ...trip,
          itinerary: (trip.itinerary || []).map((day) =>
            day.dayNumber === dayNumber
              ? { ...day, events: (day.events || []).filter((ev) => ev.id !== eventId) }
              : day
          ),
        }
      })
      return { message: 'Event removed' }
    }
    const { data } = await api.delete(`/trips/${tripId}/days/${dayNumber}/events/${eventId}`)
    return data
  },
  moveEvent: async (tripId, eventId, sourceDayNumber, targetDayNumber, newStartTime, newEndTime) => {
    const params = new URLSearchParams({
      source_day: sourceDayNumber,
      target_day: targetDayNumber,
    })
    if (newStartTime) params.append('new_start_time', newStartTime)
    if (newEndTime) params.append('new_end_time', newEndTime)
    const { data } = await api.put(`/trips/${tripId}/events/${eventId}/move?${params}`)
    return data
  },
  reorderEvents: async (tripId, dayNumber, eventIds) => {
    const { data } = await api.put(`/trips/${tripId}/days/${dayNumber}/reorder`, null, {
      params: { event_ids: eventIds }
    })
    return data
  },
  exportIcs: (tripId) => `${API_URL}/trips/${tripId}/export/ics`,
  exportJson: (tripId) => `${API_URL}/trips/${tripId}/export/json`,
  getWeather: async (tripId) => {
    const { data } = await api.get(`/trips/${tripId}/weather`)
    return data
  },
  getPacking: async (tripId) => {
    const { data } = await api.get(`/trips/${tripId}/packing`)
    return data
  },
  getBudget: async (tripId) => {
    const { data } = await api.get(`/trips/${tripId}/budget`)
    return data
  },
  updateBudget: async (tripId, budgetData) => {
    const { data } = await api.put(`/trips/${tripId}/budget`, budgetData)
    return data
  },
  updateJournal: async (tripId, journalData) => {
    const { data } = await api.put(`/trips/${tripId}/journal`, journalData)
    return data
  },
  rateEvent: async (tripId, dayNumber, eventId, ratingData) => {
    const { data } = await api.put(`/trips/${tripId}/days/${dayNumber}/events/${eventId}/rate`, ratingData)
    return data
  },
  shareTrip: async (tripId) => {
    if (DEMO_MODE) {
      await demoDelay(180)
      return { shareCode: 'demo-share-42' }
    }
    const { data } = await api.post(`/trips/${tripId}/share`)
    return data
  },
  unshareTrip: async (tripId) => {
    const { data } = await api.delete(`/trips/${tripId}/share`)
    return data
  },
  getSharedTrip: async (shareCode) => {
    const { data } = await api.get(`/trips/shared/${shareCode}`)
    return data
  },
  getCollaborators: async (tripId) => {
    if (DEMO_MODE) {
      await demoDelay(220)
      if (!DEMO_DB.collaboratorsByTrip[tripId]) {
        DEMO_DB.collaboratorsByTrip[tripId] = {
          owner: { userId: DEMO_DB.user.id, name: DEMO_DB.user.name, role: 'owner', email: DEMO_DB.user.email },
          collaborators: [{ userId: 'demo_user_2', name: 'Alex Chen', role: 'editor', email: 'alex@example.com' }],
          pendingInvites: [{ email: 'friend@example.com', name: 'Sam' }],
        }
      }
      return {
        ...DEMO_DB.collaboratorsByTrip[tripId],
      }
    }
    const { data } = await api.get(`/trips/${tripId}/collaborators`)
    return data
  },
  inviteCollaborator: async (tripId, email, role = 'editor') => {
    if (DEMO_MODE) {
      await demoDelay(220)
      if (!DEMO_DB.collaboratorsByTrip[tripId]) {
        await tripService.getCollaborators(tripId)
      }
      const normalizedEmail = (email || '').trim().toLowerCase()
      const current = DEMO_DB.collaboratorsByTrip[tripId]
      current.pendingInvites = (current.pendingInvites || []).filter((i) => i.email.toLowerCase() !== normalizedEmail)
      current.pendingInvites.push({ email: normalizedEmail, name: normalizedEmail.split('@')[0], role })
      return { message: 'Invitation sent (demo).' }
    }
    const { data } = await api.post(`/trips/${tripId}/collaborators`, { email, role })
    return data
  },
  removeCollaborator: async (tripId, userId) => {
    if (DEMO_MODE) {
      await demoDelay(200)
      if (!DEMO_DB.collaboratorsByTrip[tripId]) {
        await tripService.getCollaborators(tripId)
      }
      const current = DEMO_DB.collaboratorsByTrip[tripId]
      current.collaborators = (current.collaborators || []).filter((c) => c.userId !== userId)
      return { message: 'Collaborator removed (demo).' }
    }
    const { data } = await api.delete(`/trips/${tripId}/collaborators/${userId}`)
    return data
  },
  getComments: async (tripId, dayNumber, eventId) => {
    const { data } = await api.get(`/trips/${tripId}/days/${dayNumber}/events/${eventId}/comments`)
    return data
  },
  addComment: async (tripId, dayNumber, eventId, text) => {
    const { data } = await api.post(`/trips/${tripId}/days/${dayNumber}/events/${eventId}/comments`, { text })
    return data
  },
  deleteComment: async (tripId, commentId) => {
    const { data } = await api.delete(`/trips/${tripId}/comments/${commentId}`)
    return data
  },
  voteOnEvent: async (tripId, dayNumber, eventId, vote) => {
    const { data } = await api.post(`/trips/${tripId}/days/${dayNumber}/events/${eventId}/vote`, { vote })
    return data
  },
  getEventVotes: async (tripId, dayNumber, eventId) => {
    const { data } = await api.get(`/trips/${tripId}/days/${dayNumber}/events/${eventId}/votes`)
    return data
  },
}

export const plannerService = {
  getSeasonal: async (destination, date = null) => {
    const params = date ? { date } : {}
    const { data } = await api.get(`/planner/seasonal/${encodeURIComponent(destination)}`, { params })
    return data
  },
  quickPlan: async (destination, days = 3, date = null, interests = 'sightseeing,food') => {
    const params = { days, interests }
    if (date) params.date = date
    const { data } = await api.get(`/planner/quick-plan/${encodeURIComponent(destination)}`, { params })
    return data
  },
  createTrip: async (tripData) => {
    const { data } = await api.post('/planner/trips', tripData)
    return data
  },
  research: async (destination, interests = 'sightseeing,food') => {
    const { data } = await api.get(`/planner/research/${encodeURIComponent(destination)}`, {
      params: { interests }
    })
    return data
  },
  updateTodo: async (tripId, todoId, status) => {
    const { data } = await api.patch(`/planner/trips/${tripId}/todos/${todoId}`, { status })
    return data
  },
  assignTodo: async (tripId, todoId, assigneeId) => {
    const { data } = await api.post(`/planner/trips/${tripId}/todos/${todoId}/assign`, {
      assignee_id: assigneeId
    })
    return data
  },
  addTodo: async (tripId, todo) => {
    const { data } = await api.post(`/planner/trips/${tripId}/todos`, todo)
    return data
  },
}

export const diagnosticService = {
  diagnose: async (destination, country = null) => {
    const params = country ? { country } : {}
    const { data } = await api.get(`/diagnostic/${encodeURIComponent(destination)}`, { params })
    return data
  },
  getSocial: async (destination, comprehensive = false) => {
    const { data } = await api.get(`/diagnostic/${encodeURIComponent(destination)}/social`, {
      params: { comprehensive }
    })
    return data
  },
  getKnowledge: async (destination) => {
    const { data } = await api.get(`/diagnostic/${encodeURIComponent(destination)}/knowledge`)
    return data
  },
  getHashtags: async (destination) => {
    const { data } = await api.get(`/diagnostic/${encodeURIComponent(destination)}/hashtags`)
    return data
  },
}

export const citiesService = {
  getAll: async (region = null, country = null) => {
    const params = {}
    if (region) params.region = region
    if (country) params.country = country
    const { data } = await api.get('/cities', { params })
    return data
  },
  getRegions: async () => {
    const { data } = await api.get('/cities/regions')
    return data
  },
  getCity: async (cityName) => {
    const { data } = await api.get(`/cities/${encodeURIComponent(cityName)}`)
    return data
  },
  getDna: async (cityName) => {
    const { data } = await api.get(`/cities/dna/${encodeURIComponent(cityName)}`)
    return data
  },
  getVibes: async (cityName) => {
    const { data } = await api.get(`/cities/vibes/${encodeURIComponent(cityName)}`)
    return data
  },
  getCacheStats: async () => {
    const { data } = await api.get('/cities/cache-stats')
    return data
  },
}

export const localInsightsService = {
  getInsights: async (destination, verifiedOnly = false) => {
    const params = verifiedOnly ? { verified_only: true } : {}
    const { data } = await api.get(`/local-insights/${encodeURIComponent(destination)}`, { params })
    return data
  },
  submitInsight: async (insight) => {
    const { data } = await api.post('/local-insights', insight)
    return data
  },
  updateInsight: async (insightId, update) => {
    const { data } = await api.put(`/local-insights/${insightId}`, update)
    return data
  },
  upvoteInsight: async (insightId) => {
    const { data } = await api.post(`/local-insights/${insightId}/upvote`)
    return data
  },
  getCategories: async () => {
    const { data } = await api.get('/local-insights/categories/list')
    return data
  },
  getStats: async (destination) => {
    const { data } = await api.get(`/local-insights/stats/${encodeURIComponent(destination)}`)
    return data
  },
  applyTourismBoard: async (application) => {
    const { data } = await api.post('/local-insights/tourism-board/apply', application)
    return data
  },
  enrichCity: async (cityName, country = null) => {
    const params = country ? { country } : {}
    const { data } = await api.get(`/cities/enrich/${encodeURIComponent(cityName)}`, { params })
    return data
  },
}

export const canvaService = {
  getStatus: async () => {
    const { data } = await api.get('/canva/status')
    return data
  },
  getConnectUrl: async () => {
    const { data } = await api.get('/canva/connect')
    return data
  },
  disconnect: async () => {
    const { data } = await api.delete('/canva/disconnect')
    return data
  },
  exportToCanva: async (tripId) => {
    const { data } = await api.post(`/canva/export/${tripId}`)
    return data
  },
  getHtmlExport: (tripId) => `${API_URL}/canva/export/${tripId}/html`,
  getTemplateData: async (tripId) => {
    const { data } = await api.get(`/canva/export/${tripId}/data`)
    return data
  },
}

export const suggestionService = {
  getAll: async (tripId) => {
    const { data } = await api.get(`/suggestions/${tripId}`)
    return data
  },
  add: async (tripId, suggestion) => {
    const { data } = await api.post(`/suggestions/${tripId}`, suggestion)
    return data
  },
  heart: async (tripId, suggestionId) => {
    const { data } = await api.put(`/suggestions/${suggestionId}/heart`)
    return data
  },
  addComment: async (tripId, suggestionId, text) => {
    const { data } = await api.post(`/suggestions/${suggestionId}/comments`, { text })
    return data
  },
  delete: async (tripId, suggestionId) => {
    const { data } = await api.delete(`/suggestions/${suggestionId}`)
    return data
  },
  updateSection: async (tripId, suggestionId, section) => {
    const { data } = await api.put(`/suggestions/${suggestionId}/section`, { section })
    return data
  },
}

export const taskService = {
  getAll: async (tripId) => {
    const { data } = await api.get(`/tasks/${tripId}`)
    return data
  },
  add: async (tripId, task) => {
    const { data } = await api.post(`/tasks/${tripId}`, task)
    return data
  },
  updateStatus: async (tripId, taskId, status) => {
    const { data } = await api.put(`/tasks/${taskId}`, { status })
    return data
  },
  assign: async (tripId, taskId, userId, userName) => {
    const assignedTo = userId ? { userId, name: userName } : null
    const { data } = await api.put(`/tasks/${taskId}`, { assignedTo })
    return data
  },
  delete: async (tripId, taskId) => {
    const { data } = await api.delete(`/tasks/${taskId}`)
    return data
  },
}

export const notificationService = {
  getAll: async () => {
    const { data } = await api.get('/notifications')
    return data
  },
  markRead: async (notificationId) => {
    const { data } = await api.put(`/notifications/${notificationId}/read`)
    return data
  },
  markAllRead: async () => {
    const { data } = await api.post('/notifications/read-all')
    return data
  },
  delete: async (notificationId) => {
    const { data } = await api.delete(`/notifications/${notificationId}`)
    return data
  },
  clearAll: async () => {
    const { data } = await api.delete('/notifications')
    return data
  },
}

export const settingsService = {
  get: async () => {
    if (DEMO_MODE) {
      await demoDelay(180)
      return DEMO_DB.settings
    }
    const { data } = await api.get('/users/settings')
    return data
  },
  update: async (settings) => {
    if (DEMO_MODE) {
      await demoDelay(220)
      DEMO_DB.settings = { ...DEMO_DB.settings, ...settings }
      return DEMO_DB.settings
    }
    const { data } = await api.put('/users/settings', settings)
    return data
  },
}

export const contactService = {
  submit: async (formData) => {
    const { data } = await api.post('/users/contact', formData)
    return data
  },
}

export const billingService = {
  createCheckoutSession: async (plan, tripId = null) => {
    if (DEMO_MODE) {
      await demoDelay(300)
      const currentEmail = DEMO_AUTH.session.email
      if (currentEmail && DEMO_AUTH.users[currentEmail]) {
        const currentUser = DEMO_AUTH.users[currentEmail]
        if (plan === 'single_trip' && tripId) {
          const premiumTrips = new Set(currentUser.premiumTrips || [])
          premiumTrips.add(tripId)
          currentUser.premiumTrips = Array.from(premiumTrips)
          DEMO_DB.user.premiumTrips = currentUser.premiumTrips
        } else {
          currentUser.isPremium = true
          currentUser.premiumUntil = '2027-03-24T00:00:00.000Z'
          DEMO_DB.user.isPremium = true
          DEMO_DB.user.premiumUntil = currentUser.premiumUntil
        }
        persistDemoUsers()
      }
      return { checkout_url: `${window.location.origin}/upgrade/success?demo=1&plan=${plan}${tripId ? `&trip_id=${tripId}` : ''}` }
    }
    let url = `/billing/create-checkout-session?plan=${plan}`
    if (plan === 'single_trip' && tripId) {
      url += `&trip_id=${tripId}`
    }
    const { data } = await api.post(url)
    return data
  },
  getSubscription: async () => {
    if (DEMO_MODE) {
      await demoDelay(180)
      return { is_premium: DEMO_DB.user.isPremium, premium_until: DEMO_DB.user.premiumUntil }
    }
    const { data } = await api.get('/billing/subscription')
    return data
  },
  cancelSubscription: async () => {
    if (DEMO_MODE) {
      await demoDelay(220)
      DEMO_DB.user.isPremium = false
      return { message: 'Subscription cancelled (demo).' }
    }
    const { data } = await api.post('/billing/cancel-subscription')
    return data
  },
  createPortalSession: async () => {
    if (DEMO_MODE) {
      await demoDelay(200)
      return { portal_url: `${window.location.origin}/settings?tab=subscription&demo_portal=1` }
    }
    const { data } = await api.post('/billing/create-portal-session')
    return data
  },
}

export default api
export { DEMO_MODE }
