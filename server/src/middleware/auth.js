import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

export const COOKIE_NAME = 'kadamba_session'

export function signSession(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

/**
 * httpOnly so injected script can't read the token; sameSite=lax so it survives
 * normal top-level navigation. If the client is ever served from a different
 * domain than the API, this needs sameSite:'none' + secure:true.
 */
export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) {
    return res.status(401).json({ error: 'Sign in to continue.' })
  }

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    res.clearCookie(COOKIE_NAME, sessionCookieOptions())
    return res.status(401).json({ error: 'Your session expired. Sign in again.' })
  }

  const user = await User.findById(payload.sub)
  if (!user) {
    res.clearCookie(COOKIE_NAME, sessionCookieOptions())
    return res.status(401).json({ error: 'That account no longer exists.' })
  }

  req.user = user
  return next()
}
