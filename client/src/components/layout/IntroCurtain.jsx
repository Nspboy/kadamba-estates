import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { site } from '../../site.config.js'
import { IntroContext } from '../../lib/intro.js'
import { EASE_COAST, INTRO_HOLD } from '../../lib/motion.js'

const SEEN = 'kadamba:intro-seen'

/**
 * The front door only, once per session, and never when the visitor has asked
 * for less motion. Deep links and every return trip land with no ceremony —
 * a curtain you have to sit through twice stops being a welcome.
 */
function shouldPlay() {
  if (window.location.pathname !== '/') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(SEEN)
  } catch {
    return true // private-mode storage throws; not worth failing the page over
  }
}

export function IntroCurtain({ children }) {
  const [up, setUp] = useState(shouldPlay)

  useEffect(() => {
    if (!up) return undefined

    const timer = setTimeout(() => {
      setUp(false)
      try {
        sessionStorage.setItem(SEEN, '1')
      } catch {
        /* see shouldPlay */
      }
    }, INTRO_HOLD * 1000)

    return () => clearTimeout(timer)
  }, [up])

  /*
   * Hold the page still underneath, without `overflow: hidden` — that removes
   * the scrollbar and shifts the layout sideways at exactly the moment the
   * curtain lifts. Blocking the wheel leaves the geometry alone.
   *
   * useLenis lives in App, and parent effects run after child ones, so the
   * instance only exists from the next frame.
   */
  useEffect(() => {
    if (!up) return undefined

    const block = (event) => event.preventDefault()
    const opts = { passive: false }
    window.addEventListener('wheel', block, opts)
    window.addEventListener('touchmove', block, opts)
    const frame = requestAnimationFrame(() => window.__lenis?.stop())

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', block, opts)
      window.removeEventListener('touchmove', block, opts)
      window.__lenis?.start()
    }
  }, [up])

  return (
    <IntroContext.Provider value={!up}>
      {children}
      <AnimatePresence>{up && <Curtain />}</AnimatePresence>
    </IntroContext.Provider>
  )
}

const LETTER = { hidden: { y: '110%' }, shown: { y: '0%' } }
const LIFT = { duration: INTRO_HOLD, ease: EASE_COAST }

/**
 * Letters rise out of a clip box, a brass hairline draws under them, the
 * tagline lands. Then the whole panel leaves upward while its contents lag
 * behind at 38% — the same parallax a theatre curtain has against the set.
 */
function Curtain() {
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink px-6"
      initial={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={LIFT}
    >
      <motion.div
        className="flex flex-col items-center text-center"
        exit={{ y: '38%', opacity: 0 }}
        transition={LIFT}
      >
        <motion.h2
          className="-mr-[0.18em] flex overflow-hidden text-[clamp(2rem,10vw,2.75rem)] tracking-[0.18em] sm:-mr-[0.22em] sm:text-6xl sm:tracking-[0.22em]"
          initial="hidden"
          animate="shown"
          transition={{ staggerChildren: 0.055, delayChildren: 0.08 }}
        >
          {[...site.wordmark].map((letter, i) => (
            <motion.span
              key={`${letter}-${i}`}
              className="block"
              variants={LETTER}
              transition={{ duration: 0.85, ease: EASE_COAST }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h2>

        <motion.span
          className="mt-7 block h-px w-20 origin-left bg-brass sm:w-28"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: EASE_COAST, delay: 0.4 }}
        />

        <motion.p
          className="eyebrow mt-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.55 }}
        >
          {site.tagline}
        </motion.p>
      </motion.div>
    </motion.div>
  )
}
