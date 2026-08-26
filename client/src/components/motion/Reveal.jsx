import { motion, useReducedMotion } from 'motion/react'
import { IN_VIEW, rise } from '../../lib/motion.js'

/**
 * The site's only scroll reveal. Everything that enters on scroll uses this, so
 * the whole page moves with one rhythm.
 */
export function Reveal({ children, i = 0, as = 'div', className, ...rest }) {
  const reduced = useReducedMotion()
  const { initial, animate, transition } = rise(i, reduced)
  const Component = motion[as] ?? motion.div

  return (
    <Component
      className={className}
      initial={initial}
      whileInView={animate}
      viewport={IN_VIEW}
      transition={transition}
      {...rest}
    >
      {children}
    </Component>
  )
}
