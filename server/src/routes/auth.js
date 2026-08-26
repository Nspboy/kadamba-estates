import { Router } from 'express'
import { User } from '../models/User.js'
import { loginSchema } from '../validators/enquiry.js'
import { loginLimiter } from '../middleware/limiter.js'
import {
  COOKIE_NAME,
  requireAuth,
  sessionCookieOptions,
  signSession,
} from '../middleware/auth.js'

export const authRouter = Router()

const publicUser = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  role: user.role,
})

authRouter.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = loginSchema.parse(req.body)

  const user = await User.findOne({ email }).select('+passwordHash')
  // Same message either way — don't reveal which accounts exist.
  const ok = user && (await user.verifyPassword(password))
  if (!ok) return res.status(401).json({ error: 'That email and password do not match.' })

  res.cookie(COOKIE_NAME, signSession(user), sessionCookieOptions())
  return res.json({ user: publicUser(user) })
})

authRouter.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, sessionCookieOptions())
  res.json({ ok: true })
})

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) })
})
