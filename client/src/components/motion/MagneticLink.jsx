import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { EASE_COAST } from '../../lib/motion.js'

const PULL = 6 // px — deliberately small; more than this feels like a gimmick

/**
 * A control that leans a few pixels toward the cursor. Wraps any element via
 * `as`, so it works on both buttons and router links.
 */
export function MagneticLink({ as: Component = 'button', children, className = '', ...rest }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const Motion = motion.create(Component)

  function onMove(event) {
    if (reduced || !ref.current) return
    const box = ref.current.getBoundingClientRect()
    const dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2)
    const dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2)
    setOffset({ x: dx * PULL, y: dy * PULL })
  }

  return (
    <Motion
      ref={ref}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={offset}
      transition={{ duration: 0.5, ease: EASE_COAST }}
      {...rest}
    >
      {children}
    </Motion>
  )
}
