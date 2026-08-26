import { Router } from 'express'
import { Property } from '../models/Property.js'
import { requireAuth } from '../middleware/auth.js'
import {
  propertyCreateSchema,
  propertyUpdateSchema,
  propertyQuerySchema,
  slugify,
} from '../validators/property.js'

export const propertiesRouter = Router()

const SORTS = {
  // Pure geography: "down the coast" has to mean latitude, or the label lies.
  // Featured-first belongs to /featured, which has its own route.
  coast: { order: 1 },
  'price-asc': { 'price.amount': 1 },
  'price-desc': { 'price.amount': -1 },
  newest: { createdAt: -1 },
  'size-desc': { 'spec.builtUpSqft': -1 },
}

/** GET /api/properties — filter, sort, paginate. */
propertiesRouter.get('/', async (req, res) => {
  const { kind, status, minPrice, maxPrice, beds, q, sort, page, limit } =
    propertyQuerySchema.parse(req.query)

  const filter = {}
  if (kind) filter.kind = kind
  if (status) filter.status = status
  if (beds != null) filter['spec.beds'] = { $gte: beds }
  if (minPrice != null || maxPrice != null) {
    filter['price.amount'] = {}
    if (minPrice != null) filter['price.amount'].$gte = minPrice
    if (maxPrice != null) filter['price.amount'].$lte = maxPrice
  }
  if (q) filter.$text = { $search: q }

  const [items, total] = await Promise.all([
    Property.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Property.countDocuments(filter),
  ])

  res.json({
    items,
    page,
    limit,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  })
})

/** GET /api/properties/featured — north-to-south, for the Coastline Index. */
propertiesRouter.get('/featured', async (req, res) => {
  const items = await Property.find({ featured: true, status: { $ne: 'sold' } })
    .sort({ order: 1 })
    .limit(6)
    .lean()
  res.json({ items })
})

/** GET /api/properties/stats — the numbers behind the home-page counters. */
propertiesRouter.get('/stats', async (req, res) => {
  const [agg] = await Property.aggregate([
    {
      $group: {
        _id: null,
        listings: { $sum: 1 },
        towns: { $addToSet: '$place.town' },
        totalValue: { $sum: '$price.amount' },
        acres: { $sum: { $ifNull: ['$spec.plotAcres', 0] } },
      },
    },
  ])

  res.json({
    listings: agg?.listings ?? 0,
    towns: agg?.towns?.length ?? 0,
    totalValue: agg?.totalValue ?? 0,
    acres: Number((agg?.acres ?? 0).toFixed(2)),
  })
})

/** GET /api/properties/:slug — also accepts a raw id, so the admin form can reuse it. */
propertiesRouter.get('/:slug', async (req, res) => {
  const { slug } = req.params
  const isObjectId = /^[a-f\d]{24}$/i.test(slug)
  const property = await Property.findOne(
    isObjectId ? { _id: slug } : { slug: slug.toLowerCase() },
  ).lean()
  if (!property) return res.status(404).json({ error: 'No listing at that address.' })

  // Two neighbours up the coast, for the "elsewhere on the coast" strip.
  const nearby = await Property.find({
    _id: { $ne: property._id },
    status: { $ne: 'sold' },
  })
    .sort({ order: 1 })
    .limit(2)
    .lean()

  return res.json({ property, nearby })
})

propertiesRouter.post('/', requireAuth, async (req, res) => {
  const data = propertyCreateSchema.parse(req.body)
  data.slug ||= slugify(data.title)
  const property = await Property.create(data)
  res.status(201).json({ property })
})

propertiesRouter.patch('/:id', requireAuth, async (req, res) => {
  const data = propertyUpdateSchema.parse(req.body)
  const property = await Property.findByIdAndUpdate(req.params.id, data, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!property) return res.status(404).json({ error: 'No listing with that id.' })
  return res.json({ property })
})

propertiesRouter.delete('/:id', requireAuth, async (req, res) => {
  const property = await Property.findByIdAndDelete(req.params.id)
  if (!property) return res.status(404).json({ error: 'No listing with that id.' })
  return res.json({ deleted: property._id })
})
