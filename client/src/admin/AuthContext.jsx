import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../lib/api.js'

const AuthContext = createContext(null)

/**
 * The session lives in an httpOnly cookie, so the client can't read it — it asks
 * /auth/me once, and only on /admin routes, so public pages never trigger a 401.
 */
export function AuthProvider({ children }) {
  const { pathname } = useLocation()
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')

  const [user, setUser] = useState(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!isAdminRoute || checked) return undefined

    const controller = new AbortController()
    let active = true

    api
      .me(controller.signal)
      .then(({ user: me }) => {
        if (active) setUser(me)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setChecked(true)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [isAdminRoute, checked])

  const login = useCallback(async (credentials) => {
    const { user: me } = await api.login(credentials)
    setUser(me)
    setChecked(true)
    return me
  }, [])

  const logout = useCallback(async () => {
    await api.logout().catch(() => {})
    setUser(null)
    setChecked(true)
  }, [])

  const checking = isAdminRoute && !checked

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
