import { Router } from 'express'
import { Enquiry } from '../models/Enquiry.js'
import { Property } from '../models/Property.js'
import { requireAuth } from '../middleware/auth.js'
import { enquiryLimiter } from '../middleware/limiter.js'
import { enquiryCreateSchema, enquiryUpdateSchema } from '../validators/enquiry.js'

export const enquiriesRouter = Router()

/** POST /api/enquiries — the public form. */
enquiriesRouter.post('/', enquiryLimiter, async (req, res) => {
  const data = enquiryCreateSchema.parse(req.body)

  if (data.property) {
    const exists = await Property.exists({ _id: data.property })
    if (!exists) return res.status(422).json({ error: 'That listing no longer exists.' })
  }

  const enquiry = await Enquiry.create(data)
  // Deliberately thin response: the form only needs to know it landed.
  return res.status(201).json({ id: enquiry._id, createdAt: enquiry.createdAt })
})

/** GET /api/enquiries — admin inbox. */
enquiriesRouter.get('/', requireAuth, async (req, res) => {
  const items = await Enquiry.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .populate('property', 'title slug place.town')
    .lean()

  const counts = items.reduce(
    (acc, e) => ({ ...acc, [e.status]: (acc[e.status] ?? 0) + 1 }),
    { new: 0, contacted: 0, closed: 0 },
  )

  res.json({ items, counts })
})

enquiriesRouter.patch('/:id', requireAuth, async (req, res) => {
  const data = enquiryUpdateSchema.parse(req.body)
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after' })
    .populate('property', 'title slug place.town')
    .lean()
  if (!enquiry) return res.status(404).json({ error: 'No enquiry with that id.' })
  return res.json({ enquiry })
})

enquiriesRouter.delete('/:id', requireAuth, async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id)
  if (!enquiry) return res.status(404).json({ error: 'No enquiry with that id.' })
  return res.json({ deleted: enquiry._id })
})
