/**
 * Every brand string lives here. To rebrand the site — new company, new coast —
 * edit this file and reseed the database. Nothing else hard-codes the name.
 */
export const site = {
  name: 'Kadamba',
  wordmark: 'KADAMBA',
  tagline: 'Coastal homes, Karnataka',
  // Shown under the wordmark in the footer.
  blurb:
    'We sell nine houses at a time, on one stretch of coast, and we have walked every one of them.',

  founded: 2009,
  licence: 'RERA PRM/KA/RERA/1259/446/AG/240118/003117',

  contact: {
    email: 'desk@kadamba.in',
    phone: '+91 98450 21188',
    phoneHref: 'tel:+919845021188',
    whatsapp: 'https://wa.me/919845021188',
    address: ['2nd floor, Ballal Estate', 'Kodialbail, Mangaluru 575003', 'Karnataka, India'],
    hours: 'Monday to Saturday, 9.30 to 18.00 IST',
  },

  // The coast we cover, north to south. Used by the Coastline Index for its bounds.
  coast: {
    label: 'Brahmavar → Someshwara',
    northLat: 13.46,
    southLat: 12.76,
  },

  nav: [
    { to: '/properties', label: 'Properties' },
    { to: '/approach', label: 'Approach' },
    { to: '/contact', label: 'Contact' },
  ],

  // Three claims, each one checkable. No "trusted by thousands".
  promises: [
    {
      title: 'We walk it first',
      body: 'Nothing reaches this site until one of us has stood on the plot, read the khata, and driven the approach road in the rain.',
    },
    {
      title: 'The problems are in the listing',
      body: 'If the bathrooms need doing or the tenancy is complicated, it says so above the fold. You should not learn it on the site visit.',
    },
    {
      title: 'Nine at a time',
      body: 'We hold a small book on purpose. A wider one would mean listings none of us had seen.',
    },
  ],
}

export const KINDS = [
  { value: 'villa', label: 'Villas' },
  { value: 'heritage', label: 'Heritage' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'plot', label: 'Plots' },
]

export const SORTS = [
  { value: 'coast', label: 'Down the coast' },
  { value: 'price-asc', label: 'Price, low first' },
  { value: 'price-desc', label: 'Price, high first' },
  { value: 'size-desc', label: 'Largest built-up' },
  { value: 'newest', label: 'Newest listed' },
]

export const INTENTS = [
  { value: 'site-visit', label: 'Book a site visit' },
  { value: 'price', label: 'Ask about the price' },
  { value: 'general', label: 'Something else' },
]
