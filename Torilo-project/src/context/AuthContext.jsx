import { useCallback, useEffect, useState } from 'react'
import { apiFetch, getStoredTokens, setStoredTokens } from '../lib/api'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getStoredTokens()?.access))

  useEffect(() => {
    const tokens = getStoredTokens()
    if (!tokens?.access) {
      return
    }

    let active = true
    apiFetch('/api/auth/me/', { auth: true })
      .then((data) => {
        if (active) {
          setUser(data.user)
        }
      })
      .catch(() => {
        setStoredTokens(null)
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const tokens = getStoredTokens()
    if (!tokens?.access) {
      setUser(null)
      setLoading(false)
      return null
    }

    try {
      const data = await apiFetch('/api/auth/me/', { auth: true })
      setUser(data.user)
      return data.user
    } catch {
      setStoredTokens(null)
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const data = await apiFetch('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setStoredTokens({ access: data.access, refresh: data.refresh })
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async ({ name, email, phone, password, confirmPassword }) => {
    const data = await apiFetch('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        phone,
        password,
        confirm_password: confirmPassword ?? password,
      }),
    })
    setStoredTokens({ access: data.access, refresh: data.refresh })
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    setStoredTokens(null)
    setUser(null)
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
