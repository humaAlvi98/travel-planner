import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService, setAccessToken, getAccessToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(null)
  const [loading, setLoading] = useState(true)

  const setToken = (newToken) => {
    setAccessToken(newToken)
    setTokenState(newToken)
  }

  useEffect(() => {
    restoreSession()
  }, [])

  const restoreSession = async () => {
    try {
      // Attempt silent refresh via httpOnly cookie
      const refreshData = await authService.refresh()
      if (refreshData.token) {
        setAccessToken(refreshData.token)
        setTokenState(refreshData.token)
      }
      // Fetch full user profile (includes role)
      const profile = await authService.getProfile()
      setUser(profile)
    } catch {
      // No valid refresh token — user is not logged in
      setAccessToken(null)
      setTokenState(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const data = await authService.login(email, password)
    setAccessToken(data.token)
    setTokenState(data.token)
    setUser(data.user)
  }

  const register = async (email, password, name) => {
    // Register returns {message, email, requiresVerification} — no token yet.
    // The caller (Register.jsx) handles navigation to /verify-email directly.
    const data = await authService.register(email, password, name)
    return data
  }

  const logout = async () => {
    await authService.logout()
    setAccessToken(null)
    setTokenState(null)
    setUser(null)
    navigate('/login')
  }

  const isAuthenticated = !!user
  const role = user?.role || 'user'

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      token,
      setToken,
      login,
      register,
      logout,
      loading,
      isAuthenticated,
      role,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
