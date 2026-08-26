import { motion, useReducedMotion } from 'motion/react'
import { clipLine } from '../../lib/motion.js'

/**
 * One line of display type in an overflow-hidden box, rising out of its own
 * baseline. Used for the hero and section headings — pass each line separately
 * so they stagger.
 *
 * `play={false}` holds the line below its baseline: the hero uses it to wait
 * for the intro curtain rather than animating behind it.
 */
export function SplitLine({ children, i = 0, className = '', play = true }) {
  const reduced = useReducedMotion()
  const { initial, animate, transition } = clipLine(i, reduced)

  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className={`block ${className}`}
        initial={initial}
        animate={play ? animate : initial}
        transition={transition}
      >
        {children}
      </motion.span>
    </span>
  )
}

/** Same treatment, but triggered on scroll instead of on load. */
export function SplitLineInView({ children, i = 0, className = '' }) {
  const reduced = useReducedMotion()
  const { initial, animate, transition } = clipLine(i, reduced)

  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className={`block ${className}`}
        initial={initial}
        whileInView={animate}
        viewport={{ once: true, amount: 0.6 }}
        transition={transition}
      >
        {children}
      </motion.span>
    </span>
  )
}
