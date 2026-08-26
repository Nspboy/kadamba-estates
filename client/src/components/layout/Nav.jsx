import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { site } from '../../site.config.js'
import { EASE_COAST, EASE_TIDE } from '../../lib/motion.js'

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  // The mobile sheet owns the scroll while it's open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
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
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-700 ${
          scrolled || open
            ? 'border-ink-line bg-ink/85 backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE_COAST, delay: 0.1 }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10">
          <Link
            to="/"
            className="figures text-sm tracking-[0.34em] text-shell transition-colors duration-300 hover:text-brass"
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
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-8 w-8 flex-col items-end justify-center gap-1.5 md:hidden"
          >
            <motion.span
              className="block h-px bg-shell"
              animate={{ width: open ? 20 : 24, rotate: open ? 45 : 0, y: open ? 3.5 : 0 }}
              transition={{ duration: 0.4, ease: EASE_TIDE }}
            />
            <motion.span
              className="block h-px bg-shell"
              animate={{ width: open ? 20 : 16, rotate: open ? -45 : 0, y: open ? -3.5 : 0 }}
              transition={{ duration: 0.4, ease: EASE_TIDE }}
            />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-center bg-ink px-6 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_TIDE }}
          >
            <nav className="flex flex-col gap-3">
              {site.nav.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE_COAST, delay: 0.06 * i }}
                >
                  <NavLink
                    to={item.to}
                    className="block border-b border-ink-line py-4 font-display text-4xl text-shell"
                  >
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <a
              href={site.contact.phoneHref}
              className="figures mt-10 text-sm tracking-[0.2em] text-brass"
            >
              {site.contact.phone}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
