import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const AuthContext = createContext(null)

/**
 * The session lives in an httpOnly cookie, so the client can't read it — it asks
 * /auth/me once on mount to find out whether it is signed in.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    api
      .me(controller.signal)
      .then(({ user: me }) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setChecking(false))
    return () => controller.abort()
  }, [])

  const login = useCallback(async (credentials) => {
    const { user: me } = await api.login(credentials)
    setUser(me)
    return me
  }, [])

  const logout = useCallback(async () => {
    await api.logout().catch(() => {})
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
