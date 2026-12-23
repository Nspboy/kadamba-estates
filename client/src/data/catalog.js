/**
 * Bundled copy of the nine seeded listings from server/src/seed.js.
 *
 * Used strictly as a read-only fallback on static deployments (e.g. Vercel)
 * where the Express + MongoDB /api backend is not yet connected. Whenever a
 * live JSON API responds, api.js always uses the database instead.
 *
 * Keep in sync with server/src/seed.js.
 */
const img = (id, alt) => ({
  url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`,
  alt,
})

const RAW_LISTINGS = [
  {
    featured: true,
    title: 'Laterite house above Kaup light',
    slug: 'laterite-house-above-kaup-light',
    kind: 'villa',
    status: 'available',
    place: { town: 'Kaup', district: 'Udupi', lat: 13.2257, lng: 74.7455, distanceToSeaM: 180 },
    price: { amount: 62500000, unit: 'total', negotiable: true },
    spec: {
      beds: 4, baths: 4, builtUpSqft: 4180, plotAcres: 0.61,
      facing: 'west', yearBuilt: 2021, floors: 2,
    },
    features: [
      'Exposed laterite block walls',
      'Reclaimed teak joinery',
      'Mangalore-tile pitched roof',
      'Lighthouse view from the upper terrace',
      'Rainwater harvesting, 40,000 L sump',
      'Staff quarters and covered parking for three',
    ],
    images: [
      img('photo-1613490493576-7fde63acd811', 'Dusk over a west-facing villa with a tiled pitched roof'),
      img('photo-1600585154340-be6161a56a0c', 'Double-height living room opening to a verandah'),
      img('photo-1600607687939-ce8a6c25118c', 'Teak-lined kitchen with terrazzo counters'),
    ],
    summary:
      'Four bedrooms on a laterite shelf a short walk from Kaup lighthouse, with the Arabian Sea filling the western elevation.',
    description:
      'The house sits on the last rise before the dunes, so the ground floor stays a metre above the monsoon water table. Walls are exposed laterite cut from the plot itself. The upper terrace looks straight down the beach to the 1901 lighthouse — the reason the plan puts the primary suite and the study on that level rather than the living areas. Approach is off the Kaup–Mattu road, tarred to the gate.',
  },
  {
    featured: true,
    title: 'Fisherman’s quarter courtyard house, Malpe',
    slug: 'fishermans-quarter-courtyard-house-malpe',
    kind: 'heritage',
    status: 'available',
    place: { town: 'Malpe', district: 'Udupi', lat: 13.3494, lng: 74.7042, distanceToSeaM: 640 },
    price: { amount: 41000000, unit: 'total', negotiable: false },
    spec: {
      beds: 5, baths: 3, builtUpSqft: 3760, plotAcres: 0.34,
      facing: 'north-west', yearBuilt: 1932, floors: 2,
    },
    features: [
      'Original chowki courtyard, restored 2023',
      'Rosewood pillars on granite bases',
      'Oxide-red floors relaid by hand',
      'Two jackfruit and one mango, all bearing',
      'Walled compound with a period gate',
    ],
    images: [
      img('photo-1600566753190-17f0baa2a6c3', 'Courtyard of a restored heritage house'),
      img('photo-1600121848594-d8644e57abab', 'Rosewood pillars along a shaded verandah'),
      img('photo-1600573472550-8090b5e0745e', 'Bedroom with tall shuttered windows'),
    ],
    summary:
      'A 1932 courtyard house in the old fishing quarter, restored last year without touching the rosewood.',
    description:
      'Built by a boat-owning family in the year the pier was widened, and held by them until 2022. The restoration replaced the roof structure, the wiring, and the plumbing, and left everything else: the chowki, the pillars, the internal shutters, the oxide floors. Papers are clean and the khata is in order. Ten minutes on foot to Malpe pier, twenty by road to Udupi.',
  },
  {
    featured: false,
    title: 'Sea-facing plot at Padukere',
    slug: 'sea-facing-plot-at-padukere',
    kind: 'plot',
    status: 'available',
    place: { town: 'Padukere', district: 'Udupi', lat: 13.3167, lng: 74.6958, distanceToSeaM: 90 },
    price: { amount: 4200, unit: 'perSqft', negotiable: true },
    spec: { beds: null, baths: null, builtUpSqft: null, plotAcres: 0.78, facing: 'west', yearBuilt: null, floors: null },
    features: [
      'Direct beach access across a 6 m road',
      'Converted land, residential use cleared',
      'Compound wall on three sides',
      'Borewell at 68 m, tested sweet',
      'Power line at the boundary',
    ],
    images: [
      img('photo-1500382017468-9049fed747ef', 'Open coastal plot with sea beyond the treeline'),
      img('photo-1441974231531-c6227db76b6e', 'Casuarina belt along the shoreline'),
    ],
    summary:
      'Thirty-four thousand square feet of converted land, ninety metres from the water at Padukere.',
    description:
      'One of very few remaining converted parcels on this stretch. The plot runs east to west, so a house built to the rear boundary keeps its sea view over the road and the casuarina belt. CRZ setback has been surveyed and marked — we will share the drawing before a site visit. Sold as a whole; we are not splitting it.',
  },
  {
    featured: true,
    title: 'Tiled roof villa in the Manipal greenbelt',
    slug: 'tiled-roof-villa-manipal-greenbelt',
    kind: 'villa',
    status: 'reserved',
    place: { town: 'Manipal', district: 'Udupi', lat: 13.3525, lng: 74.7868, distanceToSeaM: 7400 },
    price: { amount: 38500000, unit: 'total', negotiable: false },
    spec: { beds: 4, baths: 5, builtUpSqft: 3920, plotAcres: 0.28, facing: 'east', yearBuilt: 2019, floors: 2 },
    features: [
      'Gated lane of nine houses',
      'Solar water heating, 300 L',
      'Standby generator, whole-house',
      'Eight-minute drive to KMC',
      'Fibre to the premises',
    ],
    images: [
      img('photo-1568605114967-8130f3a36994', 'Contemporary villa with a tiled roof at dusk'),
      img('photo-1600047509807-ba8f99d2cdde', 'Open-plan living and dining with garden doors'),
      img('photo-1600566752355-35792bedcfea', 'Primary bedroom with a reading corner'),
    ],
    summary:
      'Four bedrooms on a quiet gated lane, eight minutes from Kasturba Medical College.',
    description:
      'Built in 2019 for a family that has since moved abroad, and maintained on a service contract throughout. The plan is unremarkable in the best way: four bedrooms all with attached baths, a study that works as a fifth, and a kitchen that opens to a utility yard rather than the dining room. Reserved against a token as of this month — we are holding it until the end of the quarter.',
  },
  {
    featured: false,
    title: 'Two apartments over the Suvarna backwater',
    slug: 'two-apartments-over-the-suvarna-backwater',
    kind: 'apartment',
    status: 'available',
    place: { town: 'Kalyanpur', district: 'Udupi', lat: 13.3711, lng: 74.7419, distanceToSeaM: 5200 },
    price: { amount: 9800000, unit: 'total', negotiable: true },
    spec: { beds: 3, baths: 3, builtUpSqft: 1640, plotAcres: null, facing: 'west', yearBuilt: 2023, floors: 1 },
    features: [
      'Fifth and sixth floor, backwater side',
      'Covered parking, one bay each',
      'Lift with power backup',
      'Piped gas',
      'Sold together or singly',
    ],
    images: [
      img('photo-1522708323590-d24dbb6b0267', 'Living room with wide windows over water'),
      img('photo-1502672260266-1c1ef2d93688', 'Balcony overlooking a backwater at sunset'),
    ],
    summary:
      'A pair of three-bedroom flats facing the Suvarna backwater, one above the other.',
    description:
      'The building went up in 2023 and the backwater-facing stack is the only one worth having — the road side looks at the highway. These two are stacked, so a family buying both gets an internal stair cut for about four lakh. Society is formed and the maintenance is ₹4.20 a square foot. Priced per apartment.',
  },
  {
    featured: false,
    title: 'Areca and paddy holding at Brahmavar',
    slug: 'areca-and-paddy-holding-at-brahmavar',
    kind: 'plot',
    status: 'available',
    place: { town: 'Brahmavar', district: 'Udupi', lat: 13.4297, lng: 74.7472, distanceToSeaM: 8900 },
    price: { amount: 1850, unit: 'perSqft', negotiable: true },
    spec: { beds: null, baths: null, builtUpSqft: null, plotAcres: 2.4, facing: 'south', yearBuilt: null, floors: null },
    features: [
      '410 bearing areca palms',
      'One acre under paddy',
      'Open well plus a 90 m borewell',
      'Two-room farm building',
      'Metalled road to the boundary',
    ],
    images: [
      img('photo-1500382017468-9049fed747ef', 'Areca palms over a cleared understorey'),
      img('photo-1523348837708-15d4a09cfac2', 'Paddy field edged by coconut palms'),
    ],
    summary:
      'Two and a half acres under areca and paddy, with water that has never failed in August.',
    description:
      'A working holding, not a landscape. Four hundred and ten areca palms in bearing, an acre of paddy that the tenant has cropped for eleven seasons, and a farm building with two rooms and a store. The open well holds through summer and the borewell is a backup that has not been needed. Sold with standing crop; the tenancy is on a yearly arrangement we will explain in person.',
  },
  {
    featured: true,
    title: 'Cliff house at Someshwara',
    slug: 'cliff-house-at-someshwara',
    kind: 'villa',
    status: 'available',
    place: { town: 'Someshwara', district: 'Dakshina Kannada', lat: 12.7847, lng: 74.8567, distanceToSeaM: 120 },
    price: { amount: 87000000, unit: 'total', negotiable: false },
    spec: { beds: 3, baths: 4, builtUpSqft: 3240, plotAcres: 0.42, facing: 'west', yearBuilt: 2022, floors: 3 },
    features: [
      'Built into the rock above Someshwara beach',
      'Board-formed concrete and laterite',
      'Twelve-metre lap pool on the middle level',
      'Every room faces the sea',
      'Anodised aluminium joinery, cyclone rated',
    ],
    images: [
      img('photo-1512917774080-9991f1c4c750', 'Modern house on a rocky headland above the sea'),
      img('photo-1600585154526-990dced4db0d', 'Lap pool on a terrace facing the water'),
      img('photo-1600566753086-00f18fb6b3ea', 'Bedroom with a full-width sea view'),
    ],
    summary:
      'Three bedrooms cut into the rock above Someshwara, where the swell breaks under the terrace in July.',
    description:
      'The most exposed house we have taken on, and the best built. Board-formed concrete carries the loads, laterite fills between, and every opening is cyclone-rated anodised aluminium because ordinary joinery does not survive this position. Three levels step down the rock: parking and staff at the top, living and the lap pool in the middle, bedrooms at the bottom, closest to the water. Rudreshwara temple is a ten-minute walk south along the rocks.',
  },
  {
    featured: false,
    title: 'Row house near Panambur',
    slug: 'row-house-near-panambur',
    kind: 'villa',
    status: 'sold',
    place: { town: 'Panambur', district: 'Dakshina Kannada', lat: 12.9333, lng: 74.8, distanceToSeaM: 1500 },
    price: { amount: 21500000, unit: 'total', negotiable: false },
    spec: { beds: 3, baths: 3, builtUpSqft: 2140, plotAcres: 0.11, facing: 'north', yearBuilt: 2017, floors: 2 },
    features: ['End unit of eleven', 'Shared garden', 'Ten minutes to the port road'],
    images: [
      img('photo-1570129477492-45c003edd2be', 'Row of contemporary houses behind a low wall'),
      img('photo-1600596542815-ffad4c1539a9', 'Compact living room with stair beyond'),
    ],
    summary: 'End unit of an eleven-house row, ten minutes from the port road. Sold in June.',
    description:
      'Kept on the site as a price reference for the Panambur belt. Three bedrooms, two floors, the end unit so it has windows on three sides where the others have two. Went to a family relocating from Bengaluru at the asking price after nine days. If you are looking at this stretch, tell us and we will call you when the next one comes up.',
  },
  {
    featured: true,
    title: 'Verandah house at Ullal',
    slug: 'verandah-house-at-ullal',
    kind: 'heritage',
    status: 'available',
    place: { town: 'Ullal', district: 'Dakshina Kannada', lat: 12.8021, lng: 74.8425, distanceToSeaM: 400 },
    price: { amount: 33500000, unit: 'total', negotiable: true },
    spec: { beds: 4, baths: 2, builtUpSqft: 3100, plotAcres: 0.52, facing: 'west', yearBuilt: 1958, floors: 1 },
    features: [
      'Verandah on three sides',
      'Original Mangalore tiles, Basel Mission mark',
      'Twenty-two coconut palms',
      'Well with a hand pump, still working',
      'Needs a kitchen and bathrooms',
    ],
    images: [
      img('photo-1600585152220-90363fe7e115', 'Single-storey house with a deep verandah'),
      img('photo-1600607688969-a5bfcd646154', 'Interior awaiting restoration, tall windows'),
    ],
    summary:
      'A 1958 verandah house on half an acre at Ullal, sound in the structure and honest about the rest.',
    description:
      'The roof is original — Basel Mission tiles, and you can read the mark on the underside. Structure is sound: we had it looked at in March and the report is available. The kitchen and both bathrooms are of their time and will need doing, and the wiring is surface-run and should be redone with them. Budget forty to fifty lakh for that work. In exchange you get a verandah on three sides, twenty-two palms, and a plot this size four hundred metres from the sea.',
  },
]

// North to south by latitude — matches server/src/seed.js.
const CATALOG = [...RAW_LISTINGS]
  .sort((a, b) => b.place.lat - a.place.lat)
  .map((item, i) => ({
    ...item,
    _id: item.slug,
    order: i,
  }))

const SORTERS = {
  coast: (a, b) => a.order - b.order,
  'price-asc': (a, b) => a.price.amount - b.price.amount,
  'price-desc': (a, b) => b.price.amount - a.price.amount,
  'size-desc': (a, b) => (b.spec.builtUpSqft ?? -1) - (a.spec.builtUpSqft ?? -1),
  newest: (a, b) => (b.spec.yearBuilt ?? 0) - (a.spec.yearBuilt ?? 0),
}

export function getFeaturedProperties() {
  return {
    items: CATALOG.filter((p) => p.featured && p.status !== 'sold')
      .sort(SORTERS.coast)
      .slice(0, 6),
  }
}

export function getStats() {
  const towns = new Set(CATALOG.map((p) => p.place.town))
  const totalValue = CATALOG.reduce((sum, p) => sum + p.price.amount, 0)
  const acres = CATALOG.reduce((sum, p) => sum + (p.spec.plotAcres ?? 0), 0)
  return {
    listings: CATALOG.length,
    towns: towns.size,
    totalValue,
    acres: Number(acres.toFixed(2)),
  }
}

export function listProperties(params = {}) {
  const {
    kind = '',
    status = '',
    minPrice = '',
    maxPrice = '',
    beds = '',
    q = '',
    sort = 'coast',
    page = 1,
    limit = 9,
  } = params

  const needle = String(q).trim().toLowerCase()
  const minP = minPrice === '' || minPrice == null ? null : Number(minPrice)
  const maxP = maxPrice === '' || maxPrice == null ? null : Number(maxPrice)
  const minBeds = beds === '' || beds == null ? null : Number(beds)
  const pageNum = Math.max(1, Number(page) || 1)
  const limitNum = Math.max(1, Number(limit) || 9)

  const filtered = CATALOG.filter((p) => {
    if (kind && p.kind !== kind) return false
    if (status && p.status !== status) return false
    if (minBeds != null && (p.spec.beds ?? -1) < minBeds) return false
    if (minP != null && p.price.amount < minP) return false
    if (maxP != null && p.price.amount > maxP) return false
    if (needle) {
      const hay = [p.title, p.summary, p.place.town, p.place.district, ...p.features]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  }).sort(SORTERS[sort] ?? SORTERS.coast)

  const total = filtered.length
  const start = (pageNum - 1) * limitNum
  return {
    items: filtered.slice(start, start + limitNum),
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  }
}

export function getProperty(slugOrId) {
  const key = String(slugOrId ?? '').toLowerCase()
  const property = CATALOG.find((p) => p.slug === key || p._id === slugOrId)
  if (!property) return null

  const nearby = CATALOG.filter((p) => p._id !== property._id && p.status !== 'sold')
    .sort(SORTERS.coast)
    .slice(0, 2)

  return { property, nearby }
}
