import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import { site } from '../site.config.js'

/** Chrome for every signed-in admin page. Plain on purpose — this is a tool. */
export function AdminShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const tabs = [
    { to: '/admin/listings', label: 'Listings' },
    { to: '/admin/enquiries', label: 'Enquiries' },
  ]

  return (
    <div className="min-h-svh">
      <header className="border-b border-ink-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-6 py-5">
          <Link to="/" className="figures text-xs tracking-[0.3em] text-shell hover:text-brass">
            {site.wordmark}
          </Link>
          <span className="figures text-[0.625rem] tracking-[0.2em] text-verdigris uppercase">
            Desk
          </span>

          <nav className="flex items-center gap-6">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `figures text-[0.6875rem] tracking-[0.2em] uppercase transition-colors duration-300 ${
                    isActive ? 'text-brass' : 'text-shell-dim hover:text-shell'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-5">
            <span className="figures hidden text-[0.6875rem] text-shell-dim sm:inline">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate('/admin', { replace: true })
              }}
              className="figures border border-ink-line px-3 py-1.5 text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase transition-colors duration-300 hover:border-brass/50 hover:text-shell"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
