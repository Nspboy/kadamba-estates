import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { formatPrice, formatCoords, formatDistanceToSea, STATUS_COPY } from '../lib/format.js'
import { EASE_COAST } from '../lib/motion.js'

import { SmartImage } from '../components/SmartImage.jsx'
import { SpecLedger } from '../components/SpecLedger.jsx'
import { EnquiryForm } from '../components/EnquiryForm.jsx'
import { PropertyCard } from '../components/PropertyCard.jsx'
import { Reveal } from '../components/motion/Reveal.jsx'
import { SplitLine } from '../components/motion/SplitLine.jsx'
import { ErrorState, Loading } from '../components/States.jsx'

export function PropertyDetail() {
  const { slug } = useParams()
  const { data, error, loading } = useApi((signal) => api.property(slug, signal), [slug])

  if (loading) return <Loading label="Opening the file" />
  if (error) return <ErrorState error={error} />

  const { property, nearby } = data

  return (
    <>
      <Hero property={property} />

      <section className="px-6 py-20 sm:px-10">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="eyebrow">The house</p>
              <p className="mt-5 font-display text-2xl leading-[1.35] text-shell sm:text-[1.75rem]">
                {property.summary}
              </p>
              <p className="mt-6 text-sm leading-[1.85] text-shell-dim">{property.description}</p>
            </Reveal>

            {property.features?.length > 0 && (
              <Reveal i={1} className="mt-14">
                <p className="eyebrow">What is there</p>
                <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {property.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-3 border-b border-ink-line pb-3 text-sm text-shell-dim"
                    >
                      <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-brass" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Gallery images={property.images.slice(1)} />
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <SpecLedger property={property} />

              <div className="mt-10 border border-ink-line bg-ink-raised/40 p-6">
                <p className="eyebrow">Arrange a visit</p>
                <p className="mt-3 mb-6 text-sm leading-relaxed text-shell-dim">
                  We show houses in person, one party at a time.
                </p>
                <EnquiryForm property={property} compact />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {nearby?.length > 0 && (
        <section className="border-t border-ink-line px-6 py-20 sm:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl sm:text-4xl">Elsewhere on the coast</h2>
              <Link
                to="/properties"
                className="link-wipe figures text-xs tracking-[0.2em] text-brass uppercase"
              >
                All nine
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
              {nearby.map((item, i) => (
                <Reveal key={item._id} i={i}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/** Receives the card's image via layoutId, so the cover appears to fly in. */
function Hero({ property }) {
  const cover = property.images[0]

  return (
    <section className="relative flex min-h-[82svh] flex-col justify-end overflow-hidden">
      <motion.div className="absolute inset-0" layoutId={`cover-${property.slug}`}>
        <SmartImage
          src={cover.url}
          alt={cover.alt}
          priority
          sizes="100vw"
          className="h-full w-full object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,15,18,0.97)_0%,rgba(10,15,18,0.6)_40%,rgba(10,15,18,0.3)_75%,rgba(10,15,18,0.55)_100%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-6 pt-32 pb-14 sm:px-10 sm:pb-20">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="eyebrow">{property.place.town}</p>
          <span aria-hidden="true" className="h-px w-8 bg-ink-line" />
          <p className="figures text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase">
            {STATUS_COPY[property.status]}
          </p>
        </div>

        <h1 className="mt-5 max-w-4xl text-[2.75rem] leading-[0.98] sm:text-6xl lg:text-7xl">
          <SplitLine i={0}>{property.title}</SplitLine>
        </h1>

        <motion.div
          className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_COAST, delay: 0.5 }}
        >
          <p className="figures text-2xl text-brass sm:text-3xl">{formatPrice(property.price)}</p>
          <p className="figures text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase">
            {formatCoords(property.place)}
            <span className="mx-3 text-ink-line">/</span>
            {formatDistanceToSea(property.place.distanceToSeaM)}
          </p>
        </motion.div>
      </div>
    </section>
  )
}

/** Click to enlarge, Escape to close. Not a carousel — the photos are the point. */
function Gallery({ images }) {
  const [open, setOpen] = useState(null)
  const reduced = useReducedMotion()

  if (!images?.length) return null

  return (
    <Reveal i={2} className="mt-14">
      <p className="eyebrow">Photographs</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {images.map((image) => (
          <button
            key={image.url}
            type="button"
            onClick={() => setOpen(image)}
            className="group relative aspect-4/3 overflow-hidden border border-ink-line bg-ink"
          >
            <SmartImage
              src={image.url}
              alt={image.alt}
              sizes="(max-width: 640px) 100vw, 40vw"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
            />
          </button>
        ))}
      </div>

      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={open.alt}
          tabIndex={-1}
          ref={(node) => node?.focus()}
          onClick={() => setOpen(null)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}
          className="fixed inset-0 z-80 flex items-center justify-center bg-ink/95 p-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0.15 : 0.35 }}
        >
          <figure className="max-h-full max-w-5xl">
            <img src={open.url} alt={open.alt} className="max-h-[80svh] w-full object-contain" />
            <figcaption className="figures mt-4 text-center text-xs text-shell-dim">
              {open.alt} — press Escape to close
            </figcaption>
          </figure>
        </motion.div>
      )}
    </Reveal>
  )
}
