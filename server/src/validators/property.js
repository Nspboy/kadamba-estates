import { z } from 'zod'

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words joined by dashes.')

/**
 * `z.coerce.boolean()` maps the *string* "false" to true, which is wrong for
 * checkbox values arriving as form data. Treat the usual falsy strings as false.
 */
const flag = z.preprocess(
  (v) => (typeof v === 'string' ? !['', 'false', '0', 'off', 'no'].includes(v.toLowerCase()) : v),
  z.boolean(),
)

export const propertyCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: slug.optional(),
  kind: z.enum(['villa', 'apartment', 'plot', 'heritage']),
  status: z.enum(['available', 'reserved', 'sold']).default('available'),
  place: z.object({
    town: z.string().trim().min(2),
    district: z.string().trim().default('Dakshina Kannada'),
    lat: z.coerce.number().min(12).max(15),
    lng: z.coerce.number().min(74).max(76),
    distanceToSeaM: z.coerce.number().min(0).nullish(),
  }),
  price: z.object({
    amount: z.coerce.number().min(0),
    unit: z.enum(['total', 'perSqft']).default('total'),
    negotiable: flag.default(false),
  }),
  spec: z
    .object({
      beds: z.coerce.number().min(0).nullish(),
      baths: z.coerce.number().min(0).nullish(),
      builtUpSqft: z.coerce.number().min(0).nullish(),
      plotAcres: z.coerce.number().min(0).nullish(),
      facing: z
        .enum(['west', 'east', 'north', 'south', 'north-west', 'south-west'])
        .default('west'),
      yearBuilt: z.coerce.number().min(1800).max(2100).nullish(),
      floors: z.coerce.number().min(0).nullish(),
    })
    .default({}),
  features: z.array(z.string().trim().min(1)).default([]),
  images: z
    .array(z.object({ url: z.string().trim().min(1), alt: z.string().trim().min(1) }))
    .min(1, 'Add at least one image.'),
  summary: z.string().trim().min(10).max(320),
  description: z.string().trim().min(20),
  featured: flag.default(false),
  order: z.coerce.number().default(0),
})

export const propertyUpdateSchema = propertyCreateSchema.partial()

export const propertyQuerySchema = z.object({
  kind: z.enum(['villa', 'apartment', 'plot', 'heritage']).optional(),
  status: z.enum(['available', 'reserved', 'sold']).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  beds: z.coerce.number().min(0).optional(),
  q: z.string().trim().min(1).optional(),
  sort: z
    .enum(['coast', 'price-asc', 'price-desc', 'newest', 'size-desc'])
    .default('coast'),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(48).default(9),
})

/** "Sea-facing villa at Malpe" -> "sea-facing-villa-at-malpe" */
export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
