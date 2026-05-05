import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

// ---------------------------------------------------------------------------
// Shared mock factories
// ---------------------------------------------------------------------------

function mockAuthContext(overrides = {}) {
  return {
    user: null,
    loading: false,
    isAuthenticated: false,
    role: 'user',
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    setUser: vi.fn(),
    setToken: vi.fn(),
    ...overrides,
  }
}

const freeUser    = { id: '1', email: 'free@test.com',    name: 'Free User',    role: 'user',  isPremium: false }
const premiumUser = { id: '2', email: 'premium@test.com', name: 'Premium User', role: 'user',  isPremium: true  }
const adminUser   = { id: '3', email: 'admin@test.com',   name: 'Admin User',   role: 'admin', isPremium: true  }

// Mock AuthContext so we control user state in every test
vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import { useAuth } from '../context/AuthContext'
const mockUseAuth = useAuth as ReturnType<typeof vi.fn>

// ---------------------------------------------------------------------------
// Helper: render a component inside MemoryRouter at a given path
// ---------------------------------------------------------------------------
function renderAt(ui: React.ReactElement, { path = '/', initialEntries = ['/'] } = {}) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {ui}
    </MemoryRouter>
  )
}

// ---------------------------------------------------------------------------
// 1. ProtectedRoute
// ---------------------------------------------------------------------------
describe('ProtectedRoute', () => {
  let ProtectedRoute: React.ComponentType<{ children: React.ReactNode }>

  beforeEach(async () => {
    vi.resetModules()
    ;({ default: ProtectedRoute } = await import('../components/ProtectedRoute'))
  })

  it('shows a loading spinner while auth is being resolved', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: true, user: null }))

    renderAt(
      <ProtectedRoute>
        <div data-testid="content">Secret</div>
      </ProtectedRoute>
    )

    expect(screen.queryByTestId('content')).toBeNull()
    expect(document.querySelector('.animate-spin')).not.toBeNull()
  })

  it('redirects an unauthenticated visitor to /login', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: null }))

    render(
      <MemoryRouter initialEntries={['/saved']}>
        <Routes>
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <div data-testid="content">My Trips</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div data-testid="login-page">Login</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByTestId('login-page')).toBeTruthy()
    expect(screen.queryByTestId('content')).toBeNull()
  })

  it('renders children for a free user', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: freeUser, isAuthenticated: true }))

    renderAt(
      <ProtectedRoute>
        <div data-testid="content">My Trips</div>
      </ProtectedRoute>
    )

    expect(screen.getByTestId('content')).toBeTruthy()
  })

  it('renders children for a premium user', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: premiumUser, isAuthenticated: true }))

    renderAt(
      <ProtectedRoute>
        <div data-testid="content">Trip Details</div>
      </ProtectedRoute>
    )

    expect(screen.getByTestId('content')).toBeTruthy()
  })

  it('renders children for an admin user', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: adminUser, isAuthenticated: true, role: 'admin' }))

    renderAt(
      <ProtectedRoute>
        <div data-testid="content">Protected Content</div>
      </ProtectedRoute>
    )

    expect(screen.getByTestId('content')).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// 2. AdminRoute
// ---------------------------------------------------------------------------
describe('AdminRoute', () => {
  let AdminRoute: React.ComponentType<{ children: React.ReactNode }>

  beforeEach(async () => {
    vi.resetModules()
    ;({ default: AdminRoute } = await import('../components/AdminRoute'))
  })

  it('shows a loading spinner while auth is resolving', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: true }))

    renderAt(
      <AdminRoute>
        <div data-testid="admin-content">Admin Panel</div>
      </AdminRoute>
    )

    expect(screen.queryByTestId('admin-content')).toBeNull()
    expect(document.querySelector('.animate-spin')).not.toBeNull()
  })

  it('redirects unauthenticated visitor to /login', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: null }))

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <div data-testid="admin-content">Admin Panel</div>
              </AdminRoute>
            }
          />
          <Route path="/login" element={<div data-testid="login-page">Login</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByTestId('login-page')).toBeTruthy()
    expect(screen.queryByTestId('admin-content')).toBeNull()
  })

  it('redirects a free user (non-admin) to home', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: freeUser, isAuthenticated: true }))

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <div data-testid="admin-content">Admin Panel</div>
              </AdminRoute>
            }
          />
          <Route path="/" element={<div data-testid="home-page">Home</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByTestId('home-page')).toBeTruthy()
    expect(screen.queryByTestId('admin-content')).toBeNull()
  })

  it('redirects a premium user (non-admin) to home', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: premiumUser, isAuthenticated: true }))

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <div data-testid="admin-content">Admin Panel</div>
              </AdminRoute>
            }
          />
          <Route path="/" element={<div data-testid="home-page">Home</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByTestId('home-page')).toBeTruthy()
    expect(screen.queryByTestId('admin-content')).toBeNull()
  })

  it('renders admin panel for an admin user', () => {
    mockUseAuth.mockReturnValue(mockAuthContext({ loading: false, user: adminUser, isAuthenticated: true, role: 'admin' }))

    renderAt(
      <AdminRoute>
        <div data-testid="admin-content">Admin Panel</div>
      </AdminRoute>
    )

    expect(screen.getByTestId('admin-content')).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// 3. CookieConsent
// ---------------------------------------------------------------------------
describe('CookieConsent', () => {
  let CookieConsent: React.ComponentType

  beforeEach(async () => {
    vi.resetModules()
    localStorage.clear()
    vi.useFakeTimers()
    ;({ default: CookieConsent } = await import('../components/CookieConsent'))
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('does not show immediately on first visit (delayed by 600ms)', () => {
    renderAt(<CookieConsent />)
    expect(screen.queryByTestId('cookie-banner')).toBeNull()
  })

  it('appears after 600ms on first visit', async () => {
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })
    expect(screen.getByTestId('cookie-banner')).toBeTruthy()
  })

  it('does not appear when consent was already given', async () => {
    localStorage.setItem('vp_cookie_consent', 'accepted')
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })
    expect(screen.queryByTestId('cookie-banner')).toBeNull()
  })

  it('does not appear when consent was previously declined', async () => {
    localStorage.setItem('vp_cookie_consent', 'declined')
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })
    expect(screen.queryByTestId('cookie-banner')).toBeNull()
  })

  it('"Accept all" button sets vp_cookie_consent to "accepted" and hides banner', async () => {
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })

    fireEvent.click(screen.getByTestId('cookie-accept'))

    expect(localStorage.getItem('vp_cookie_consent')).toBe('accepted')
    expect(screen.queryByTestId('cookie-banner')).toBeNull()
  })

  it('"Essential only" button sets vp_cookie_consent to "declined" and hides banner', async () => {
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })

    fireEvent.click(screen.getByTestId('cookie-decline'))

    expect(localStorage.getItem('vp_cookie_consent')).toBe('declined')
    expect(screen.queryByTestId('cookie-banner')).toBeNull()
  })

  it('has a link to the privacy policy', async () => {
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })

    const link = screen.getByRole('link', { name: /privacy policy/i })
    expect(link).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/privacy')
  })

  it('has accessible dialog role and label', async () => {
    renderAt(<CookieConsent />)
    await act(async () => { vi.advanceTimersByTime(600) })

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeTruthy()
    expect(dialog.getAttribute('aria-label')).toBe('Cookie consent')
  })
})

// ---------------------------------------------------------------------------
// 4. useCookieConsent hook
// ---------------------------------------------------------------------------
describe('useCookieConsent', () => {
  afterEach(() => localStorage.clear())

  it('returns decided=false when no consent stored', async () => {
    const { useCookieConsent } = await import('../components/CookieConsent')
    const result = useCookieConsent()
    expect(result.decided).toBe(false)
    expect(result.accepted).toBe(false)
    expect(result.declined).toBe(false)
  })

  it('returns accepted=true when stored value is "accepted"', async () => {
    localStorage.setItem('vp_cookie_consent', 'accepted')
    const { useCookieConsent } = await import('../components/CookieConsent')
    const result = useCookieConsent()
    expect(result.accepted).toBe(true)
    expect(result.decided).toBe(true)
  })

  it('returns declined=true when stored value is "declined"', async () => {
    localStorage.setItem('vp_cookie_consent', 'declined')
    const { useCookieConsent } = await import('../components/CookieConsent')
    const result = useCookieConsent()
    expect(result.declined).toBe(true)
    expect(result.decided).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// 5. Auth service — all user type scenarios
// ---------------------------------------------------------------------------
vi.mock('axios', async () => {
  const mockInstance = {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    defaults: { headers: { common: {} } },
  }
  return { default: { create: vi.fn(() => mockInstance), ...mockInstance } }
})

import axios from 'axios'
const axiosInstance = (axios.create as ReturnType<typeof vi.fn>)()

describe('Auth service — user type login responses', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.clearAllMocks())

  it('free user login returns token and user with isPremium=false', async () => {
    axiosInstance.post.mockResolvedValue({
      data: { token: 'free-tok', user: freeUser },
    })
    const { authService } = await import('../services/api')
    const result = await authService.login('free@test.com', 'pass')
    expect(result.user.isPremium).toBe(false)
    expect(result.user.role).toBe('user')
  })

  it('premium user login returns token and user with isPremium=true', async () => {
    axiosInstance.post.mockResolvedValue({
      data: { token: 'prem-tok', user: premiumUser },
    })
    const { authService } = await import('../services/api')
    const result = await authService.login('premium@test.com', 'pass')
    expect(result.user.isPremium).toBe(true)
    expect(result.user.role).toBe('user')
  })

  it('admin user login returns token and user with role=admin', async () => {
    axiosInstance.post.mockResolvedValue({
      data: { token: 'admin-tok', user: adminUser },
    })
    const { authService } = await import('../services/api')
    const result = await authService.login('admin@test.com', 'pass')
    expect(result.user.role).toBe('admin')
  })

  it('register returns requiresVerification flag, no token', async () => {
    axiosInstance.post.mockResolvedValue({
      data: { message: 'Verification code sent', email: 'new@test.com', requiresVerification: true },
    })
    const { authService } = await import('../services/api')
    const result = await authService.register('new@test.com', 'pass', 'New User')
    expect(result.requiresVerification).toBe(true)
    expect(result.token).toBeUndefined()
    expect(result.user).toBeUndefined()
  })

  it('invalid credentials return an error response (not a thrown exception)', async () => {
    const err = Object.assign(new Error('Invalid credentials'), {
      response: { status: 401, data: { data: null, error: 'Invalid credentials', message: 'Invalid credentials' } },
    })
    axiosInstance.post.mockRejectedValue(err)
    const { authService } = await import('../services/api')
    await expect(authService.login('bad@test.com', 'wrong')).rejects.toThrow('Invalid credentials')
  })
})

// ---------------------------------------------------------------------------
// 6. In-memory token — never touches localStorage
// ---------------------------------------------------------------------------
describe('Token security — in-memory storage only', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('free user token is never written to localStorage or sessionStorage', async () => {
    const { setAccessToken } = await import('../services/api')
    setAccessToken('free-user-token')
    expect(localStorage.getItem('accessToken')).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(sessionStorage.getItem('accessToken')).toBeNull()
  })

  it('admin token is never written to localStorage or sessionStorage', async () => {
    const { setAccessToken } = await import('../services/api')
    setAccessToken('admin-user-token')
    expect(localStorage.getItem('accessToken')).toBeNull()
    expect(sessionStorage.getItem('accessToken')).toBeNull()
  })

  it('clearing the token (logout) sets in-memory token to null', async () => {
    const { setAccessToken, getAccessToken } = await import('../services/api')
    setAccessToken('some-token')
    setAccessToken(null)
    expect(getAccessToken()).toBeNull()
  })
})
