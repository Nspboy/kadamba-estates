import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'

import { useAuth } from './AuthContext.jsx'
import { ApiError } from '../lib/api.js'
import { site } from '../site.config.js'
import { EASE_COAST } from '../lib/motion.js'
import { Loading } from '../components/States.jsx'

const field =
  'w-full border border-ink-line bg-ink-raised px-3.5 py-3 text-base text-shell sm:text-sm ' +
  'transition-colors duration-300 focus:border-brass focus:outline-none'

export function Login() {
  const { user, checking, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [sending, setSending] = useState(false)

  if (checking) return <Loading label="Checking your session" />
  if (user) return <Navigate to={location.state?.from ?? '/admin/listings'} replace />

  async function onSubmit(event) {
    event.preventDefault()
    setSending(true)
    setErrors({})
    setNotice('')

    try {
      await login(values)
      navigate(location.state?.from ?? '/admin/listings', { replace: true })
    } catch (err) {
      setSending(false)
      if (err instanceof ApiError && err.fields) setErrors(err.fields)
      else setNotice(err.message)
    }
  }

  return (
    <section className="flex min-h-svh items-center justify-center px-5 py-10">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE_COAST }}
      >
        <p className="figures text-sm tracking-[0.34em] text-shell">{site.wordmark}</p>
        <h1 className="mt-6 text-4xl">Staff sign in</h1>
        <p className="mt-3 text-sm text-shell-dim">
          For the desk only. Listings and enquiries live behind this.
        </p>

        <form onSubmit={onSubmit} noValidate className="mt-10 space-y-4">
          <label className="block">
            <span className="eyebrow mb-1.5 block">Email</span>
            <input
              className={field}
              type="email"
              autoComplete="username"
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
            />
            {errors.email && (
              <span className="mt-1.5 block text-xs text-brass-lit">{errors.email}</span>
            )}
          </label>

          <label className="block">
            <span className="eyebrow mb-1.5 block">Password</span>
            <input
              className={field}
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
            />
            {errors.password && (
              <span className="mt-1.5 block text-xs text-brass-lit">{errors.password}</span>
            )}
          </label>

          {notice && (
            <p role="alert" className="text-sm text-brass-lit">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="figures min-h-[48px] w-full border border-brass px-6 py-3.5 text-xs tracking-[0.22em] text-brass uppercase transition-colors duration-500 hover:bg-brass hover:text-ink disabled:opacity-50"
          >
            {sending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="figures mt-8 text-[0.6875rem] leading-relaxed tracking-[0.1em] text-shell-dim/60">
          Seeded account: admin@kadamba.in / kadamba-admin
          <br />
          Change ADMIN_PASSWORD in server/.env and reseed.
        </p>
      </motion.div>
    </section>
  )
}
