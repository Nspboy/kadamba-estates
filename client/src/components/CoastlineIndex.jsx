import { useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react'
import { PropertyCard } from './PropertyCard.jsx'
import { site } from '../site.config.js'

/*
 * The signature element.
 *
 * These listings lie along one stretch of coast, and the order they appear in is
 * the order you'd meet them driving south. On desktop the rail makes that literal:
 * a hairline coast, a tick per listing at its true latitude, and a brass marker
 * that travels as you scroll. On smaller screens a compact sticky bar echoes the
 * same north-to-south track above the cards.
 */

const VIEW_W = 56
const VIEW_H = 700
const PAD = 18

/** A coastline, not a ruler: gentle westward bays between headlands. */
const COAST_PATH = `M 34 ${PAD}
  C 26 90, 40 142, 30 212
  C 21 282, 38 332, 28 402
  C 19 472, 36 524, 30 592
  C 26 642, 33 662, 31 ${VIEW_H - PAD}`

/** Latitude normalized 0 (north) to 1 (south). */
function latRatio(lat) {
  const { northLat, southLat } = site.coast
  return Math.min(1, Math.max(0, (northLat - lat) / (northLat - southLat)))
}

/** Latitude to SVG y — the same mapping the ticks and the labels both use. */
function latToY(lat) {
  return PAD + latRatio(lat) * (VIEW_H - PAD * 2)
}

export function CoastlineIndex({ items }) {
  const cardsRef = useRef(null)
  const pathRef = useRef(null)
  const reduced = useReducedMotion()

  const markerX = useMotionValue(34)
  const markerY = useMotionValue(PAD)
  const barProgress = useMotionValue(0)
  const [activeIndex, setActiveIndex] = useState(0)

  const { scrollYProgress } = useScroll({
    target: cardsRef,
    offset: ['start 65%', 'end 85%'],
  })

  // Ride the actual curve rather than a straight line down the middle.
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const t = Math.min(1, Math.max(0, progress))
    barProgress.set(t)

    const path = pathRef.current
    if (path) {
      const point = path.getPointAtLength(t * path.getTotalLength())
      markerX.set(point.x)
      markerY.set(point.y)
    }

    const next = Math.min(items.length - 1, Math.floor(t * items.length))
    setActiveIndex((current) => (current === next ? current : next))
  })

  if (!items.length) return null

  const activeItem = items[activeIndex] ?? items[0]

  return (
    <section className="border-t border-ink-line px-5 py-16 sm:px-10 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 sm:mb-14">
          <div>
            <p className="eyebrow">The coastline</p>
            <h2 className="mt-3 max-w-xl text-[clamp(2.125rem,8.5vw,2.75rem)] sm:text-5xl lg:text-6xl">
              Nine houses, north <span className="font-display italic">to</span> south
            </h2>
          </div>
          <p className="figures text-xs text-shell-dim">{site.coast.label}</p>
        </header>

        <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-14">
          {/* Desktop rail. aria-hidden: the cards already name every town. */}
          <div className="hidden lg:block" aria-hidden="true">
            <div className="sticky top-28">
              <div className="relative h-[34rem]">
                <svg
                  viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                  preserveAspectRatio="none"
                  className="absolute inset-y-0 left-0 h-full w-14 overflow-visible"
                >
                  <path
                    ref={pathRef}
                    d={COAST_PATH}
                    fill="none"
                    stroke="var(--color-ink-line)"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />

                  {items.map((property, i) => {
                    const y = latToY(property.place.lat)
                    const on = i === activeIndex
                    return (
                      <line
                        key={property._id}
                        x1="42"
                        x2={on ? 54 : 48}
                        y1={y}
                        y2={y}
                        stroke={on ? 'var(--color-brass)' : 'var(--color-ink-line)'}
                        strokeWidth="1.5"
                        vectorEffect="non-scaling-stroke"
                        className="transition-all duration-500"
                      />
                    )
                  })}

                  {/* Marker: a soft halo and a hard dot, so it reads at 14px wide. */}
                  <motion.circle
                    cx={markerX}
                    cy={markerY}
                    r="9"
                    fill="var(--color-brass)"
                    opacity="0.16"
                  />
                  <motion.circle
                    cx={markerX}
                    cy={markerY}
                    r="3.5"
                    fill="var(--color-brass-lit)"
                  />
                </svg>

                {/* Town names ticked off down the coast, at their true latitudes. */}
                <div className="absolute inset-y-0 left-16 right-0">
                  {items.map((property, i) => (
                    <motion.p
                      key={property._id}
                      className="figures absolute text-[0.6875rem] tracking-[0.2em] whitespace-nowrap uppercase"
                      style={{ top: `${(latToY(property.place.lat) / VIEW_H) * 100}%` }}
                      animate={{
                        color:
                          i === activeIndex
                            ? 'var(--color-brass-lit)'
                            : 'var(--color-shell-dim)',
                        opacity: i === activeIndex ? 1 : 0.45,
                        x: i === activeIndex && !reduced ? 4 : 0,
                      }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {property.place.town}
                    </motion.p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            {/* Compact sticky coastline tracker for mobile and tablet. */}
            <div
              aria-hidden="true"
              className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 -mx-5 mb-6 flex items-center gap-3.5 border-y border-ink-line bg-ink/92 px-5 py-3 backdrop-blur-lg sm:-mx-10 sm:top-[calc(4.25rem+env(safe-area-inset-top))] sm:mb-8 sm:px-10 lg:hidden"
            >
              <span className="figures w-24 shrink-0 truncate text-[0.6875rem] tracking-[0.18em] text-brass-lit uppercase sm:w-28">
                {activeItem.place.town}
              </span>

              <div className="relative flex h-4 flex-1 items-center">
                <div className="h-px w-full bg-ink-line" />
                <motion.div
                  className="absolute inset-x-0 h-px origin-left bg-brass/70"
                  style={{ scaleX: barProgress }}
                />
                {items.map((property, i) => (
                  <span
                    key={property._id}
                    style={{ left: `${latRatio(property.place.lat) * 100}%` }}
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                      i === activeIndex
                        ? 'h-2.5 w-2.5 bg-brass-lit shadow-[0_0_0_4px_rgba(192,138,62,0.18)]'
                        : 'h-1 w-1 bg-shell-dim/45'
                    }`}
                  />
                ))}
              </div>

              <span className="figures shrink-0 text-[0.625rem] tracking-[0.14em] text-shell-dim">
                {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
            </div>

            <div ref={cardsRef} className="grid gap-5 sm:grid-cols-2 sm:gap-8">
              {items.map((property, i) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  active={i === activeIndex}
                  priority={i < 2}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
