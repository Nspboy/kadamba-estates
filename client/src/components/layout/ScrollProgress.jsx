import { motion, useScroll, useSpring } from 'motion/react'

/** A brass hairline across the top of the viewport. The only always-on motion. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const width = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-60 h-px origin-left bg-brass"
      style={{ scaleX: width }}
    />
  )
}
