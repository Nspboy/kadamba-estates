import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { SmartImage } from './SmartImage.jsx'
import { formatPrice, formatArea, propertyLabel, STATUS_COPY } from '../lib/format.js'

const STATUS_TONE = {
  available: 'text-brass border-brass/40',
  reserved: 'text-verdigris border-verdigris/40',
  sold: 'text-shell-dim border-shell-dim/30',
}

/**
 * `active` is set by the Coastline Index when the marker reaches this listing —
 * it lifts the brass hairline without the visitor having to hover.
 */
export function PropertyCard({ property, active = false, priority = false }) {
  const cover = property.images?.[0]

  return (
    <motion.article
      className={`group relative border transition-colors duration-500 ${
        active ? 'border-brass/60 bg-ink-raised' : 'border-ink-line bg-ink-raised/40'
      }`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to={`/properties/${property.slug}`} className="block focus-visible:outline-offset-4">
        <div className="relative aspect-4/3 overflow-hidden bg-ink">
          <motion.div
            className="h-full w-full"
            // layoutId hands this image to the detail page's hero.
            layoutId={`cover-${property.slug}`}
          >
            <SmartImage
              src={cover?.url}
              alt={cover?.alt ?? property.title}
              priority={priority}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </motion.div>

          <span
            className={`figures absolute top-3 left-3 border bg-ink/80 px-2 py-1 text-[0.625rem] tracking-[0.18em] uppercase backdrop-blur-sm ${STATUS_TONE[property.status]}`}
          >
            {STATUS_COPY[property.status]}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <p className="eyebrow">{property.place.town}</p>

          <h3 className="mt-2.5 text-2xl text-shell sm:text-[1.6rem]">{property.title}</h3>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-shell-dim">
            {property.summary}
          </p>

          <dl className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1.5 border-t border-ink-line pt-4">
            <dt className="sr-only">Price</dt>
            <dd className="figures text-base text-brass">{formatPrice(property.price)}</dd>
            <dt className="sr-only">Type</dt>
            <dd className="text-xs text-shell-dim capitalize">{propertyLabel(property)}</dd>
            <dt className="sr-only">Area</dt>
            <dd className="figures ml-auto text-xs text-shell-dim">{formatArea(property)}</dd>
          </dl>
        </div>
      </Link>
    </motion.article>
  )
}
