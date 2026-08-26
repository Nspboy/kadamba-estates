import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import { Loading } from '../components/States.jsx'

/** Gate for every /admin route below the login page. */
export function RequireAuth() {
  const { user, checking } = useAuth()
  const location = useLocation()

  if (checking) return <Loading label="Checking your session" />
  if (!user) return <Navigate to="/admin" replace state={{ from: location.pathname }} />

  return <Outlet />
}
