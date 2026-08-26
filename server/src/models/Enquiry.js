import mongoose from 'mongoose'

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    // Set when the enquiry came from a property page rather than /contact.
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null },
    intent: {
      type: String,
      enum: ['site-visit', 'price', 'general'],
      default: 'general',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'closed'],
      default: 'new',
    },
    source: { type: String, default: 'website', trim: true },
  },
  { timestamps: true },
)

enquirySchema.index({ status: 1, createdAt: -1 })

export const Enquiry = mongoose.model('Enquiry', enquirySchema)
