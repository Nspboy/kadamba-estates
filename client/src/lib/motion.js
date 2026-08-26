/**
 * One motion vocabulary for the whole site. Two easings, one rise distance, one
 * stagger step — variety here reads as noise, not craft.
 *
 * Every export is a plain object or a factory, so components stay declarative.
 */
export const EASE_COAST = [0.16, 1, 0.3, 1] // long settle, used for entrances
export const EASE_TIDE = [0.65, 0, 0.35, 1] // symmetric, used for exits and toggles

export const RISE = 24
export const STAGGER = 0.07

/** Section and card entrances. Pass `i` to stagger a list. */
export const rise = (i = 0, reduced = false) => ({
  initial: reduced ? { opacity: 0 } : { opacity: 0, y: RISE },
  animate: reduced ? { opacity: 1 } : { opacity: 1, y: 0 },
  transition: { duration: reduced ? 0.3 : 0.85, ease: EASE_COAST, delay: i * STAGGER },
})

/** Two clipped rows of display type, rising out of their own baselines. */
export const clipLine = (i = 0, reduced = false) => ({
  initial: reduced ? { opacity: 0 } : { y: '110%' },
  animate: reduced ? { opacity: 1 } : { y: '0%' },
  transition: { duration: reduced ? 0.3 : 1.1, ease: EASE_COAST, delay: 0.15 + i * 0.11 },
})

/**
 * How long the intro curtain holds before it starts lifting, in seconds. The
 * hero's own sequence is gated on the same moment, so the two overlap instead
 * of queueing — one continuous reveal, not two waits.
 */
export const INTRO_HOLD = 1.05

/*
 * The hero's ambient drift and the scroll cue's pulse are the two endless loops
 * on the site, and they live in CSS (`.ambient-drift`, `.cue-run` in
 * styles/index.css) rather than here. They interact with nothing, so the
 * compositor should own them — and a CSS `prefers-reduced-motion` query stops
 * them the moment the visitor changes the setting, with no reload.
 */

/** The hero's horizon: a clip-path opening upward from the waterline. */
export const horizon = (reduced = false) => ({
  initial: reduced
    ? { opacity: 0 }
    : { clipPath: 'inset(58% 0% 0% 0%)', scale: 1.06 },
  animate: reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
  transition: { duration: reduced ? 0.4 : 1.6, ease: EASE_COAST },
})

/** Page-level crossfade, driven by AnimatePresence in App. */
export const pageFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  // Short on purpose: AnimatePresence runs exit then enter, so this is doubled.
  transition: { duration: 0.28, ease: EASE_TIDE },
}

/** Viewport trigger shared by every scroll reveal, so thresholds never drift. */
export const IN_VIEW = { once: true, amount: 0.25, margin: '0px 0px -80px 0px' }
