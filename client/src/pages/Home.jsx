import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { site } from '../site.config.js'
import { horizon } from '../lib/motion.js'
import { useIntroDone } from '../lib/intro.js'
import { formatCoords } from '../lib/format.js'

import { SmartImage } from '../components/SmartImage.jsx'
import { CoastlineIndex } from '../components/CoastlineIndex.jsx'
import { EnquiryForm } from '../components/EnquiryForm.jsx'
import { Reveal } from '../components/motion/Reveal.jsx'
import { SplitLine, SplitLineInView } from '../components/motion/SplitLine.jsx'
import { Counter } from '../components/motion/Counter.jsx'
import { MagneticLink } from '../components/motion/MagneticLink.jsx'
import { ErrorState, Loading } from '../components/States.jsx'

export function Home() {
  const featured = useApi((signal) => api.featuredProperties(signal), [])
  const stats = useApi((signal) => api.stats(signal), [])

  if (featured.loading) return <Loading label="Reading the coast" />
  if (featured.error) return <ErrorState error={featured.error} onRetry={() => window.location.reload()} />

  const items = featured.data?.items ?? []

  return (
    <>
      <Hero property={items[0]} />
      <Promises />
      <CoastlineIndex items={items} />
      <Numbers stats={stats.data} />
      <Closing />
    </>
  )
}

/**
 * The page-load set piece: the photograph unmasks upward from the waterline while
 * the display lines rise out of their baselines and the coordinates land last.
 * This is the only orchestrated sequence on the site.
 *
 * It waits on the intro curtain — `play` goes true the instant the curtain
 * starts lifting, so the unmask happens behind it rather than after it.
 */
function Hero({ property }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const play = useIntroDone()
  const { initial, animate, transition } = horizon(reduced)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '18%'])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const cueOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0])

  const cover = property?.images?.[0]

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={initial}
        animate={play ? animate : initial}
        transition={transition}
      >
        <motion.div className="absolute inset-0 h-[118%]" style={{ y: imageY }}>
          {/*
           * Drift is a CSS loop (see `.ambient-drift`), nested inside the parallax
           * so the two compose rather than fight: the wrapper owns `y`, this owns
           * scale and a little sideways travel.
           */}
          <div className="ambient-drift absolute inset-0">
            <SmartImage
              src={cover?.url}
              alt={cover?.alt ?? 'A sea-facing house on the Karnataka coast at dusk'}
              priority
              sizes="100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </motion.div>
        {/* Two stops, not a decorative gradient: legibility at the foot, depth at the head. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,15,18,0.96)_0%,rgba(10,15,18,0.55)_38%,rgba(10,15,18,0.25)_70%,rgba(10,15,18,0.6)_100%)]" />
      </motion.div>

      <motion.div
        className="relative mx-auto w-full max-w-7xl px-6 pt-32 pb-16 sm:px-10 sm:pb-24"
        style={{ opacity: copyOpacity }}
      >
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: play ? 1 : 0 }}
          transition={{ duration: 0.9, delay: 0.5 }}
        >
          {site.tagline}
        </motion.p>

        <h1 className="mt-6 max-w-4xl text-[3.25rem] leading-[0.95] sm:text-7xl lg:text-8xl">
          <SplitLine i={0} play={play}>
            Houses that
          </SplitLine>
          <SplitLine i={1} play={play}>
            answer to the <span className="font-display italic text-brass-lit">sea</span>
          </SplitLine>
        </h1>

        <motion.div
          className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
          initial={{ opacity: 0, y: 14 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 1, delay: 0.95 }}
        >
          <MagneticLink
            as={Link}
            to="/properties"
            className="figures group relative overflow-hidden border border-brass px-6 py-3.5 text-xs tracking-[0.22em] text-brass uppercase transition-colors duration-500 hover:text-ink"
          >
            <span className="absolute inset-0 -translate-y-full bg-brass transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
            <span className="relative">See the nine</span>
          </MagneticLink>

          {property && (
            <p className="figures text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase">
              {formatCoords(property.place)}
              <span className="mx-3 text-ink-line">/</span>
              Arabian Sea
              <span className="mx-3 text-ink-line">/</span>
              {property.place.distanceToSeaM} m
            </p>
          )}
        </motion.div>
      </motion.div>

      <ScrollCue play={play} opacity={cueOpacity} />
    </section>
  )
}

/**
 * A hint, not a control. The hero is full-height with no visible seam at the
 * fold, so something has to say there is more below. It leaves as soon as you
 * act on it — a cue that stays is nagging.
 *
 * Hidden below 640px: phone visitors scroll a full-height image by instinct,
 * and the corner it would sit in is where the coordinate strip wraps to.
 */
function ScrollCue({ play, opacity }) {
  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute right-6 bottom-16 hidden flex-col items-center gap-4 sm:right-10 sm:bottom-24 sm:flex"
    >
      <motion.div
        className="flex flex-col items-center gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: play ? 1 : 0 }}
        transition={{ duration: 1, delay: play ? 1.5 : 0 }}
      >
        <span className="figures text-[0.625rem] tracking-[0.3em] text-shell-dim uppercase [writing-mode:vertical-rl]">
          Scroll
        </span>
        {/* Under reduced motion the segment simply sits at the top of the line. */}
        <span className="relative block h-14 w-px overflow-hidden bg-ink-line">
          <span className="cue-run absolute inset-x-0 top-0 block h-1/3 bg-brass-lit" />
        </span>
      </motion.div>
    </motion.div>
  )
}

/** Three claims, each one a visitor could hold us to. */
function Promises() {
  return (
    <section className="px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
          <SplitLineInView i={0}>A small book,</SplitLineInView>
          <SplitLineInView i={1}>
            <span className="font-display italic text-brass">walked</span> end to end
          </SplitLineInView>
        </h2>

        <div className="mt-16 grid gap-10 border-t border-ink-line pt-12 sm:grid-cols-3 sm:gap-8">
          {site.promises.map((promise, i) => (
            <Reveal key={promise.title} i={i} as="article">
              <h3 className="text-2xl text-shell">{promise.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-shell-dim">{promise.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Four figures from the database, counted up once. */
function Numbers({ stats }) {
  if (!stats) return null

  const cells = [
    { label: 'Listings held', value: stats.listings, format: (n) => String(Math.round(n)) },
    { label: 'Towns covered', value: stats.towns, format: (n) => String(Math.round(n)) },
    {
      label: 'On the book',
      value: stats.totalValue / 10000000,
      format: (n) => `₹${n.toFixed(1)} Cr`,
    },
    { label: 'Acres', value: stats.acres, format: (n) => n.toFixed(2) },
  ]

  return (
    <section className="border-t border-ink-line bg-ink-raised/30 px-6 py-20 sm:px-10">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {cells.map((cell, i) => (
          <Reveal key={cell.label} i={i}>
            <p className="text-4xl text-brass sm:text-5xl">
              <Counter value={cell.value} format={cell.format} />
            </p>
            <p className="eyebrow mt-3">{cell.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="px-6 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="eyebrow">Talk to the desk</p>
          <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl">
            Tell us the town <span className="font-display italic text-brass">and</span> the
            budget
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-shell-dim">
            We will say honestly whether we have something, and if we do not, roughly what your
            number buys on that stretch this year. No brochure, no drip campaign.
          </p>
          <div className="mt-8 space-y-1.5 text-sm">
            <a
              href={`mailto:${site.contact.email}`}
              className="link-wipe block text-shell-dim hover:text-shell"
            >
              {site.contact.email}
            </a>
            <a
              href={site.contact.phoneHref}
              className="link-wipe figures block text-shell-dim hover:text-shell"
            >
              {site.contact.phone}
            </a>
          </div>
        </Reveal>

        <Reveal i={1}>
          <EnquiryForm />
        </Reveal>
      </div>
    </section>
  )
}
