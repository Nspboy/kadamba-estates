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
 * the order you'd meet them driving south. The rail makes that literal: a hairline
 * coast, a tick per listing at its true latitude, and a brass marker that travels
 * as you scroll. Whichever listing the marker has reached takes a brass border.
 *
 * The rail is desktop-only — at 375px there is no margin to put it in, and the
 * cards carry the town name themselves.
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

/** Latitude to SVG y — the same mapping the ticks and the labels both use. */
function latToY(lat) {
  const { northLat, southLat } = site.coast
  const t = (northLat - lat) / (northLat - southLat)
  return PAD + Math.min(1, Math.max(0, t)) * (VIEW_H - PAD * 2)
}

export function CoastlineIndex({ items }) {
  const cardsRef = useRef(null)
  const pathRef = useRef(null)
  const reduced = useReducedMotion()

  const markerX = useMotionValue(34)
  const markerY = useMotionValue(PAD)
  const [activeIndex, setActiveIndex] = useState(0)

  const { scrollYProgress } = useScroll({
    target: cardsRef,
    offset: ['start 65%', 'end 85%'],
  })

  // Ride the actual curve rather than a straight line down the middle.
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const path = pathRef.current
    if (!path) return

    const t = Math.min(1, Math.max(0, progress))
    const point = path.getPointAtLength(t * path.getTotalLength())
    markerX.set(point.x)
    markerY.set(point.y)

    const next = Math.min(items.length - 1, Math.floor(t * items.length))
    setActiveIndex((current) => (current === next ? current : next))
  })

  if (!items.length) return null

  return (
    <section className="border-t border-ink-line px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <header className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The coastline</p>
            <h2 className="mt-3 max-w-xl text-4xl sm:text-5xl lg:text-6xl">
              Nine houses, north <span className="font-display italic">to</span> south
            </h2>
          </div>
          <p className="figures text-xs text-shell-dim">{site.coast.label}</p>
        </header>

        <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-14">
          {/* The rail. aria-hidden: the cards already name every town. */}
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

          <div ref={cardsRef} className="grid gap-6 sm:grid-cols-2 sm:gap-8">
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
    </section>
  )
}
