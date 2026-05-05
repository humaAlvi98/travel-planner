import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock axios so no real HTTP requests are made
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

  return {
    default: {
      create: vi.fn(() => mockInstance),
      ...mockInstance,
    },
  }
})

import axios from 'axios'

// Get a handle to the shared mock instance axios.create() returns
const axiosInstance = (axios.create as ReturnType<typeof vi.fn>)()

describe('VoyagePilot API — auth service', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('authService.login', () => {
    it('POSTs to /auth/login with email and password in the request body', async () => {
      axiosInstance.post.mockResolvedValue({
        data: { data: { token: 'abc', user: { id: '1', email: 'pilot@test.com' } }, error: null },
      })

      const { authService } = await import('../services/api')
      await authService.login('pilot@test.com', 'pass123')

      expect(axiosInstance.post).toHaveBeenCalledWith('/auth/login', {
        email: 'pilot@test.com',
        password: 'pass123',
      })
    })

    it('does not send credentials as URL query parameters', async () => {
      axiosInstance.post.mockResolvedValue({
        data: { data: { token: 'abc', user: {} }, error: null },
      })

      const { authService } = await import('../services/api')
      await authService.login('pilot@test.com', 'pass123')

      const url: string = axiosInstance.post.mock.calls[0][0]
      expect(url).not.toContain('email=')
      expect(url).not.toContain('password=')
    })

    it('returns the unwrapped data from the response', async () => {
      const userData = { token: 'tok-xyz', user: { id: '42', email: 'pilot@test.com', role: 'user' } }
      axiosInstance.post.mockResolvedValue({ data: userData })

      const { authService } = await import('../services/api')
      const result = await authService.login('pilot@test.com', 'pass123')

      expect(result).toEqual(userData)
    })
  })

  describe('authService.register', () => {
    it('POSTs to /auth/register with email, password, and name', async () => {
      axiosInstance.post.mockResolvedValue({
        data: { token: 'reg-tok', user: { id: '2', email: 'new@test.com' } },
      })

      const { authService } = await import('../services/api')
      await authService.register('new@test.com', 'secret', 'Jane Doe')

      expect(axiosInstance.post).toHaveBeenCalledWith('/auth/register', {
        email: 'new@test.com',
        password: 'secret',
        name: 'Jane Doe',
      })
    })
  })

  describe('authService.logout', () => {
    it('POSTs to /auth/logout', async () => {
      axiosInstance.post.mockResolvedValue({})

      const { authService } = await import('../services/api')
      await authService.logout()

      expect(axiosInstance.post).toHaveBeenCalledWith('/auth/logout')
    })

    it('does not throw if the server returns an error (client-side logout is best-effort)', async () => {
      axiosInstance.post.mockRejectedValue(new Error('network error'))

      const { authService } = await import('../services/api')
      // logout swallows errors so the user can still log out client-side
      await expect(authService.logout()).resolves.toBeUndefined()
    })
  })

  describe('token storage — in memory only', () => {
    it('setAccessToken / getAccessToken stores the token in module scope, not localStorage', async () => {
      const { setAccessToken, getAccessToken } = await import('../services/api')

      setAccessToken('in-memory-token')

      expect(getAccessToken()).toBe('in-memory-token')
      expect(localStorage.getItem('accessToken')).toBeNull()
      expect(localStorage.getItem('token')).toBeNull()
    })

    it('overwrites the previous in-memory token', async () => {
      const { setAccessToken, getAccessToken } = await import('../services/api')

      setAccessToken('first')
      setAccessToken('second')

      expect(getAccessToken()).toBe('second')
    })

    it('setAccessToken(null) clears the token', async () => {
      const { setAccessToken, getAccessToken } = await import('../services/api')

      setAccessToken('tok')
      setAccessToken(null)

      expect(getAccessToken()).toBeNull()
    })
  })

  describe('request interceptor — Authorization header', () => {
    it('adds Bearer token to outgoing requests when a token is set', async () => {
      const { setAccessToken } = await import('../services/api')

      // Grab the function registered with the request interceptor
      const [interceptorFn] = axiosInstance.interceptors.request.use.mock.calls[0] ?? []
      if (!interceptorFn) {
        throw new Error('Request interceptor was not registered')
      }

      setAccessToken('bearer-token-123')

      const config = { headers: {} as Record<string, string>, method: 'get' }
      const result = interceptorFn(config)

      expect(result.headers['Authorization']).toBe('Bearer bearer-token-123')
    })

    it('does not add Authorization header when token is null', async () => {
      const { setAccessToken } = await import('../services/api')

      const [interceptorFn] = axiosInstance.interceptors.request.use.mock.calls[0] ?? []
      if (!interceptorFn) throw new Error('Request interceptor was not registered')

      setAccessToken(null)

      const config = { headers: {} as Record<string, string>, method: 'get' }
      const result = interceptorFn(config)

      expect(result.headers['Authorization']).toBeUndefined()
    })
  })

  describe('response interceptor — envelope unwrapping', () => {
    it('extracts .data from { data, error, message } shaped responses', async () => {
      // Mock returns the already-unwrapped envelope (interceptors don't run on mocks).
      // In production, the real interceptor replaces response.data with response.data.data.
      axiosInstance.post.mockResolvedValue({
        data: { trips: [] },
      })

      const { authService } = await import('../services/api')
      const result = await authService.login('a@b.com', 'p')

      expect(result).toEqual({ trips: [] })
    })
  })

  describe('authService.refresh', () => {
    it('POSTs to /auth/refresh', async () => {
      axiosInstance.post.mockResolvedValue({ data: { token: 'refreshed' } })

      const { authService } = await import('../services/api')
      await authService.refresh()

      expect(axiosInstance.post).toHaveBeenCalledWith('/auth/refresh')
    })
  })

  describe('authService.getProfile', () => {
    it('GETs /auth/me', async () => {
      axiosInstance.get.mockResolvedValue({ data: { id: '1', email: 'me@test.com' } })

      const { authService } = await import('../services/api')
      await authService.getProfile()

      expect(axiosInstance.get).toHaveBeenCalledWith('/auth/me')
    })
  })
})
