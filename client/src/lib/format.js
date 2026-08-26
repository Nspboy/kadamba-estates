/**
 * Indian property prices are spoken in crore and lakh, not millions — a listing
 * at 87000000 is "₹8.7 Cr" to every buyer who will ever read it.
 */
export function formatPrice(price) {
  if (!price) return '—'
  const { amount, unit } = price
  if (unit === 'perSqft') return `₹${amount.toLocaleString('en-IN')}/sq ft`

  if (amount >= 10000000) {
    const cr = amount / 10000000
    // 8.7 Cr, but 12 Cr rather than 12.0 Cr
    return `₹${cr % 1 === 0 ? cr : cr.toFixed(2).replace(/\.?0+$/, '')} Cr`
  }
  if (amount >= 100000) {
    const l = amount / 100000
    return `₹${l % 1 === 0 ? l : l.toFixed(1)} L`
  }
  return `₹${amount.toLocaleString('en-IN')}`
}

/** Full rupee figure for the detail page's spec ledger. */
export function formatRupees(amount) {
  return `₹${Number(amount ?? 0).toLocaleString('en-IN')}`
}

export function formatArea(property) {
  const { builtUpSqft, plotAcres } = property.spec ?? {}
  const parts = []
  if (builtUpSqft) parts.push(`${builtUpSqft.toLocaleString('en-IN')} sq ft`)
  if (plotAcres) parts.push(`${plotAcres} ac`)
  return parts.join(' · ') || '—'
}

/** "4 BHK villa · Malpe" — the one-line label on cards and in the admin table. */
export function propertyLabel(property) {
  const beds = property.spec?.beds ? `${property.spec.beds} BHK ` : ''
  return `${beds}${property.kind} · ${property.place?.town ?? ''}`.trim()
}

/** "12.7847° N  74.8567° E" — the mono coordinate strip. */
export function formatCoords(place) {
  if (!place) return ''
  return `${place.lat.toFixed(4)}° N   ${place.lng.toFixed(4)}° E`
}

export function formatDistanceToSea(metres) {
  if (metres == null) return 'inland'
  if (metres < 1000) return `${metres} m to the sea`
  return `${(metres / 1000).toFixed(1)} km to the sea`
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const STATUS_COPY = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
}
