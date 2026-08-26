import {
  formatRupees,
  formatCoords,
  formatDistanceToSea,
  formatPrice,
} from '../lib/format.js'

/**
 * The numbers, set as a ledger rather than prose — a buyer comparing two houses
 * reads down this column, so every row is mono and right-aligned on its figure.
 */
export function SpecLedger({ property }) {
  const { spec, place, price } = property

  const rows = [
    ['Asking', formatPrice(price), price.negotiable ? 'negotiable' : 'firm'],
    price.unit === 'total' ? ['In figures', formatRupees(price.amount), null] : null,
    spec.beds != null ? ['Bedrooms', String(spec.beds), null] : null,
    spec.baths != null ? ['Bathrooms', String(spec.baths), null] : null,
    spec.builtUpSqft
      ? ['Built up', `${spec.builtUpSqft.toLocaleString('en-IN')} sq ft`, null]
      : null,
    spec.plotAcres ? ['Plot', `${spec.plotAcres} acres`, null] : null,
    spec.floors != null ? ['Floors', String(spec.floors), null] : null,
    spec.facing ? ['Facing', spec.facing, null] : null,
    spec.yearBuilt ? ['Built', String(spec.yearBuilt), null] : null,
    ['Town', `${place.town}, ${place.district}`, null],
    ['Position', formatCoords(place), formatDistanceToSea(place.distanceToSeaM)],
  ].filter(Boolean)

  return (
    <dl className="border-t border-ink-line">
      {rows.map(([label, value, note]) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 border-b border-ink-line py-3.5"
        >
          <dt className="text-xs tracking-[0.14em] text-shell-dim uppercase">{label}</dt>
          <dd className="figures text-right text-sm text-shell">
            <span className="capitalize">{value}</span>
            {note && (
              <span className="ml-2 text-[0.6875rem] text-verdigris lowercase">{note}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
