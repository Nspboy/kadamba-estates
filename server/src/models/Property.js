import mongoose from 'mongoose'

/**
 * Every listing sits somewhere on the coast between Mangaluru and Kaup, so `place`
 * carries real coordinates — the Coastline Index on the home page reads `lat` to
 * position each property on the map.
 */
const placeSchema = new mongoose.Schema(
  {
    town: { type: String, required: true, trim: true },
    district: { type: String, default: 'Dakshina Kannada', trim: true },
    lat: { type: Number, required: true, min: 12, max: 15 },
    lng: { type: Number, required: true, min: 74, max: 76 },
    distanceToSeaM: { type: Number, min: 0, default: null },
  },
  { _id: false },
)

const priceSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: ['total', 'perSqft'], default: 'total' },
    negotiable: { type: Boolean, default: false },
  },
  { _id: false },
)

const specSchema = new mongoose.Schema(
  {
    beds: { type: Number, min: 0, default: null },
    baths: { type: Number, min: 0, default: null },
    builtUpSqft: { type: Number, min: 0, default: null },
    plotAcres: { type: Number, min: 0, default: null },
    facing: {
      type: String,
      enum: ['west', 'east', 'north', 'south', 'north-west', 'south-west'],
      default: 'west',
    },
    yearBuilt: { type: Number, min: 1800, max: 2100, default: null },
    floors: { type: Number, min: 0, default: null },
  },
  { _id: false },
)

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
  },
  { _id: false },
)

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    kind: {
      type: String,
      required: true,
      enum: ['villa', 'apartment', 'plot', 'heritage'],
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold'],
      default: 'available',
    },
    place: { type: placeSchema, required: true },
    price: { type: priceSchema, required: true },
    spec: { type: specSchema, default: () => ({}) },
    features: { type: [String], default: [] },
    images: {
      type: [imageSchema],
      validate: {
        validator: (v) => v.length > 0,
        message: 'A listing needs at least one image.',
      },
    },
    summary: { type: String, required: true, trim: true, maxlength: 320 },
    description: { type: String, required: true, trim: true },
    featured: { type: Boolean, default: false },
    // Sort key for the Coastline Index: 0 is the northernmost listing.
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
)

propertySchema.index({ kind: 1, status: 1 })
propertySchema.index({ featured: -1, order: 1 })
propertySchema.index({ title: 'text', summary: 'text', 'place.town': 'text' })

export const Property = mongoose.model('Property', propertySchema)
