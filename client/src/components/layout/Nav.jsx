import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { site } from '../../site.config.js'
import { EASE_COAST, EASE_TIDE } from '../../lib/motion.js'

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const reduced = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  // The mobile sheet owns the scroll while it's open, including Lenis.
  useEffect(() => {
    if (!open) return undefined

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.__lenis?.stop()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.__lenis?.start()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <>
      <a
        href="#main"
        className="figures sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:border focus:border-brass focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:tracking-[0.18em] focus:text-brass focus:uppercase"
      >
        Skip to content
      </a>

      <motion.header
        className={`fixed inset-x-0 top-0 z-50 border-b pt-[env(safe-area-inset-top)] transition-colors duration-700 ${
          open
            ? 'border-ink-line bg-ink'
            : scrolled
              ? 'border-ink-line bg-ink/88 backdrop-blur-xl'
              : 'border-transparent bg-transparent'
        }`}
        initial={{ y: reduced ? 0 : -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: reduced ? 0.3 : 0.9, ease: EASE_COAST, delay: reduced ? 0 : 0.1 }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-[4.25rem] sm:px-10">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="figures py-2 text-[0.8125rem] tracking-[0.28em] text-shell transition-colors duration-300 hover:text-brass sm:text-sm sm:tracking-[0.34em]"
          >
            {site.wordmark}
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            {site.nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `link-wipe figures text-[0.6875rem] tracking-[0.2em] uppercase transition-colors duration-300 ${
                    isActive ? 'text-brass' : 'text-shell-dim hover:text-shell'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <a
              href={site.contact.phoneHref}
              className="figures border border-brass/50 px-4 py-2 text-[0.6875rem] tracking-[0.2em] text-brass uppercase transition-colors duration-500 hover:border-brass hover:bg-brass hover:text-ink"
            >
              {site.contact.phone}
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="-mr-2.5 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
          >
            <motion.span
              className="block h-px bg-shell"
              animate={{ width: open ? 22 : 24, rotate: open ? 45 : 0, y: open ? 3.5 : 0 }}
              transition={{ duration: reduced ? 0.15 : 0.4, ease: EASE_TIDE }}
            />
            <motion.span
              className="block h-px bg-shell"
              animate={{ width: open ? 22 : 16, rotate: open ? -45 : 0, y: open ? -3.5 : 0 }}
              transition={{ duration: reduced ? 0.15 : 0.4, ease: EASE_TIDE }}
            />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ink px-5 pt-[calc(5.5rem+env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.3, ease: EASE_TIDE }}
          >
            <nav className="flex flex-col border-t border-ink-line">
              {[{ to: '/', label: 'Home' }, ...site.nav].map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0.2 : 0.55,
                    ease: EASE_COAST,
                    delay: reduced ? 0 : 0.04 * i,
                  }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[4rem] items-baseline justify-between border-b border-ink-line py-4 font-display text-[2.25rem] leading-none transition-colors duration-300 ${
                        isActive ? 'text-brass-lit' : 'text-shell active:text-brass'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        <span
                          className={`figures text-[0.625rem] tracking-[0.22em] uppercase ${
                            isActive ? 'text-brass' : 'text-shell-dim/50'
                          }`}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </>
                    )}
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <div className="mt-10 space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={site.contact.phoneHref}
                  className="figures flex min-h-[48px] items-center justify-center border border-brass px-5 py-3 text-xs tracking-[0.2em] text-brass uppercase transition-colors duration-300 active:bg-brass active:text-ink"
                >
                  Call {site.contact.phone}
                </a>
                <a
                  href={site.contact.whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="figures flex min-h-[48px] items-center justify-center border border-ink-line px-5 py-3 text-xs tracking-[0.2em] text-shell-dim uppercase transition-colors duration-300 active:border-brass/50 active:text-shell"
                >
                  WhatsApp
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-ink-line pt-5">
                <a
                  href={`mailto:${site.contact.email}`}
                  className="figures text-xs text-shell-dim active:text-shell"
                >
                  {site.contact.email}
                </a>
                <span className="eyebrow text-[0.625rem]">{site.coast.label}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
