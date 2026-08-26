import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

/**
 * Counts up to `value` once, when scrolled into view. `format` renders the
 * running number, so the same component does rupees, acres and plain counts.
 */
export function Counter({ value, format = (n) => Math.round(n).toLocaleString('en-IN'), duration = 1400 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView) return undefined
    if (reduced) {
      setShown(value)
      return undefined
    }

    let frame
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      // Same long settle as the rest of the site's entrances.
      const eased = 1 - Math.pow(1 - t, 4)
      setShown(value * eased)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value, duration, reduced])

  return (
    <span ref={ref} className="figures tabular-nums">
      {format(shown)}
    </span>
  )
}
