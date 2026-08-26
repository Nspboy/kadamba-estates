import { z } from 'zod'

export const enquiryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Tell us your name.').max(120),
  email: z.email('That email address looks off.').trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .max(24)
    .regex(/^[+()\d\s-]*$/, 'Use digits, spaces, and + ( ) - only.')
    .default(''),
  message: z.string().trim().min(10, 'A sentence or two helps us help you.').max(2000),
  property: z
    .string()
    .trim()
    .regex(/^[a-f\d]{24}$/i, 'Unknown property.')
    .nullish(),
  intent: z.enum(['site-visit', 'price', 'general']).default('general'),
})

export const enquiryUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'closed']),
})

export const loginSchema = z.object({
  email: z.email('That email address looks off.').trim().toLowerCase(),
  password: z.string().min(1, 'Enter your password.'),
})
