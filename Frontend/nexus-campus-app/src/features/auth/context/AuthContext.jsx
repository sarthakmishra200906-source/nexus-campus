import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { apiRequest } from '../services/authApi.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    // The session lives in an HttpOnly cookie, so restore identity from the API instead of browser storage.
    let isMounted = true
    apiRequest('/api/auth/me')
      .then((result) => {
        if (isMounted) setUser(result.user)
      })
      .catch((error) => {
        if (!isMounted) return
        setUser(null)
        if (!error.message.includes('Please sign in') && !error.message.includes('session')) {
          setAuthError(error.message)
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setUser(result.user)
    setAuthError('')
    return result.user
  }, [])

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, authError, login, logout }),
    [user, isLoading, authError, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
