import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { site } from '../site.config.js'
import { formatPrice, formatCoords, formatDistanceToSea, STATUS_COPY } from '../lib/format.js'
import { EASE_COAST, EASE_TIDE } from '../lib/motion.js'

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
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (loading) return <Loading label="Opening the file" />
  if (error) return <ErrorState error={error} />

  const { property, nearby } = data

  return (
    <>
      <Hero property={property} />

      <section className="px-5 py-14 sm:px-10 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="eyebrow">The house</p>
              <p className="mt-4 font-display text-[1.45rem] leading-[1.35] text-shell sm:mt-5 sm:text-[1.75rem]">
                {property.summary}
              </p>
              <p className="mt-5 text-sm leading-[1.85] text-shell-dim sm:mt-6">
                {property.description}
              </p>
            </Reveal>

            {/* Surface the key figures immediately after the summary on mobile. */}
            <Reveal i={1} className="mt-10 lg:hidden">
              <p className="eyebrow mb-4">Key figures</p>
              <SpecLedger property={property} />
            </Reveal>

            {property.features?.length > 0 && (
              <Reveal i={1} className="mt-10 sm:mt-14">
                <p className="eyebrow">What is there</p>
                <ul className="mt-4 grid gap-x-8 gap-y-3 sm:mt-5 sm:grid-cols-2">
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

            <Gallery images={property.images.slice(1)} onOpenChange={setLightboxOpen} />
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <div className="hidden lg:block">
                <SpecLedger property={property} />
              </div>

              <div
                id="enquire"
                className="scroll-mt-24 border border-ink-line bg-ink-raised/40 p-5 sm:p-6 lg:mt-10"
              >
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
        <section className="border-t border-ink-line px-5 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
              <h2 className="text-3xl sm:text-4xl">Elsewhere on the coast</h2>
              <Link
                to="/properties"
                className="link-wipe figures py-1 text-xs tracking-[0.2em] text-brass uppercase"
              >
                All nine
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
              {nearby.map((item, i) => (
                <Reveal key={item._id} i={i}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <MobileActionBar property={property} hidden={lightboxOpen} />
    </>
  )
}

/** Receives the card's image via layoutId, so the cover appears to fly in. */
function Hero({ property }) {
  const cover = property.images[0]

  return (
    <section className="relative flex min-h-[72svh] flex-col justify-end overflow-hidden sm:min-h-[82svh]">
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

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-28 pb-10 sm:px-10 sm:pt-32 sm:pb-20">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="eyebrow">{property.place.town}</p>
          <span aria-hidden="true" className="h-px w-8 bg-ink-line" />
          <p className="figures text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase">
            {STATUS_COPY[property.status]}
          </p>
        </div>

        <h1 className="mt-4 max-w-4xl text-[clamp(2.25rem,9.5vw,3rem)] leading-[0.98] sm:mt-5 sm:text-6xl lg:text-7xl">
          <SplitLine i={0}>{property.title}</SplitLine>
        </h1>

        <motion.div
          className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8 sm:gap-y-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_COAST, delay: 0.5 }}
        >
          <p className="figures text-2xl text-brass sm:text-3xl">{formatPrice(property.price)}</p>
          <p className="figures flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] tracking-[0.14em] text-shell-dim uppercase sm:tracking-[0.16em]">
            <span className="whitespace-nowrap">{formatCoords(property.place)}</span>
            <span aria-hidden="true" className="hidden text-ink-line sm:inline">
              /
            </span>
            <span className="whitespace-nowrap">
              {formatDistanceToSea(property.place.distanceToSeaM)}
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}

/**
 * Click to enlarge; supports touch swipe, tap controls and Escape/arrows.
 * Not a carousel — the photos are the point.
 */
function Gallery({ images, onOpenChange }) {
  const [openIndex, setOpenIndex] = useState(null)
  const touchStartX = useRef(null)
  const closeBtnRef = useRef(null)
  const reduced = useReducedMotion()

  const isOpen = openIndex !== null
  const current = isOpen ? images[openIndex] : null

  useEffect(() => {
    onOpenChange?.(isOpen)
  }, [isOpen, onOpenChange])

  useEffect(() => {
    if (!isOpen) return undefined

    closeBtnRef.current?.focus({ preventScroll: true })
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.__lenis?.stop()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenIndex(null)
      else if (event.key === 'ArrowRight' && images.length > 1) {
        setOpenIndex((i) => (i + 1) % images.length)
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        setOpenIndex((i) => (i - 1 + images.length) % images.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.__lenis?.start()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, images.length])

  if (!images?.length) return null

  const step = (delta) =>
    setOpenIndex((i) => (i === null ? null : (i + delta + images.length) % images.length))

  return (
    <Reveal i={2} className="mt-10 sm:mt-14">
      <p className="eyebrow">Photographs</p>
      <div className="mt-4 grid gap-3.5 sm:mt-5 sm:grid-cols-2 sm:gap-4">
        {images.map((image, idx) => (
          <button
            key={image.url}
            type="button"
            onClick={() => setOpenIndex(idx)}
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

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            onClick={() => setOpenIndex(null)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || images.length < 2) return
              const dx = e.changedTouches[0].clientX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1)
            }}
            className="fixed inset-0 z-80 flex flex-col items-center justify-center bg-ink/96 px-4 pt-[max(4rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.3, ease: EASE_TIDE }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpenIndex(null)
              }}
              aria-label="Close photograph"
              className="figures fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] flex h-11 w-11 items-center justify-center border border-ink-line bg-ink/90 text-lg text-shell transition-colors duration-300 hover:border-brass hover:text-brass sm:top-5 sm:right-5"
            >
              ×
            </button>

            <figure
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full w-full max-w-5xl flex-col items-center"
            >
              <img
                src={current.url}
                alt={current.alt}
                className="max-h-[70svh] w-full object-contain sm:max-h-[78svh]"
              />
              <figcaption className="figures mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-shell-dim">
                {images.length > 1 && (
                  <span className="text-brass">
                    {openIndex + 1} / {images.length}
                  </span>
                )}
                <span>{current.alt}</span>
                <span className="hidden text-shell-dim/60 sm:inline">— press Escape to close</span>
              </figcaption>
            </figure>

            {images.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-5 flex items-center gap-3 sm:mt-6"
              >
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photograph"
                  className="figures flex h-11 min-w-[5.5rem] items-center justify-center border border-ink-line px-4 text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase transition-colors duration-300 hover:border-brass hover:text-brass"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photograph"
                  className="figures flex h-11 min-w-[5.5rem] items-center justify-center border border-ink-line px-4 text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase transition-colors duration-300 hover:border-brass hover:text-brass"
                >
                  Next
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Reveal>
  )
}

/**
 * Sticky bottom call/enquire strip on mobile & tablet once past the hero.
 * Steps out of the way when the enquiry form itself or the lightbox is visible.
 */
function MobileActionBar({ property, hidden }) {
  const [eligible, setEligible] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    const update = () => {
      const pastHero = window.scrollY > 360
      const enquire = document.getElementById('enquire')
      const reachedEnquire = enquire
        ? enquire.getBoundingClientRect().top <= window.innerHeight * 0.85
        : false
      setEligible(pastHero && !reachedEnquire)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [property._id])

  const show = eligible && !hidden

  function scrollToEnquire() {
    const target = document.getElementById('enquire')
    if (!target) return
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -88 })
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-line bg-ink/94 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
          initial={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.35, ease: EASE_COAST }}
        >
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="figures truncate text-base leading-tight text-brass">
                {formatPrice(property.price)}
              </p>
              <p className="eyebrow truncate text-[0.5625rem] tracking-[0.2em] text-shell-dim">
                {property.place.town}
              </p>
            </div>

            <a
              href={site.contact.phoneHref}
              className="figures flex h-11 shrink-0 items-center justify-center border border-ink-line px-3.5 text-[0.6875rem] tracking-[0.18em] text-shell-dim uppercase transition-colors duration-300 active:border-brass active:text-brass"
            >
              Call
            </a>
            <button
              type="button"
              onClick={scrollToEnquire}
              className="figures flex h-11 shrink-0 items-center justify-center border border-brass bg-brass px-4 text-[0.6875rem] tracking-[0.18em] text-ink uppercase transition-colors duration-300 active:bg-brass-lit"
            >
              Enquire
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
