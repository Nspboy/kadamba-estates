import { motion } from 'motion/react'
import { pageFade } from '../../lib/motion.js'

/**
 * Wraps each routed page so AnimatePresence can crossfade between them.
 * Deliberately only opacity — sliding whole pages fights the scroll position.
 */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={pageFade.initial}
      animate={pageFade.animate}
      exit={pageFade.exit}
      transition={pageFade.transition}
    >
      {children}
    </motion.div>
  )
}
