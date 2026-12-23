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
      <header className="border-b border-ink-line pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:gap-x-8 sm:px-6 sm:py-5">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/"
              className="figures py-1 text-xs tracking-[0.26em] text-shell hover:text-brass sm:tracking-[0.3em]"
            >
              {site.wordmark}
            </Link>
            <span className="figures text-[0.625rem] tracking-[0.2em] text-verdigris uppercase">
              Desk
            </span>
          </div>

          <nav className="order-3 flex w-full items-center gap-6 border-t border-ink-line pt-3 sm:order-2 sm:w-auto sm:border-0 sm:pt-0">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `figures py-1 text-[0.6875rem] tracking-[0.2em] uppercase transition-colors duration-300 ${
                    isActive ? 'text-brass' : 'text-shell-dim hover:text-shell'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <div className="order-2 ml-auto flex items-center gap-5 sm:order-3">
            <span className="figures hidden text-[0.6875rem] text-shell-dim sm:inline">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate('/admin', { replace: true })
              }}
              className="figures min-h-[38px] border border-ink-line px-3 py-1.5 text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase transition-colors duration-300 hover:border-brass/50 hover:text-shell sm:min-h-0"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}
