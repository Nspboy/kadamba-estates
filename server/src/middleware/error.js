import { ZodError } from 'zod'

/** 404 for anything that didn't match a route. Express 5 rejects `app.use('*')`. */
export function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` })
}

/**
 * Express 5 forwards rejected promises here automatically, so route handlers
 * don't need try/catch.
 */
export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(422).json({
      error: 'Some fields need another look.',
      fields: Object.fromEntries(
        err.issues.map((i) => [i.path.join('.') || '_', i.message]),
      ),
    })
  }

  // Mongoose schema validation
  if (err.name === 'ValidationError') {
    return res.status(422).json({
      error: 'Some fields need another look.',
      fields: Object.fromEntries(
        Object.entries(err.errors).map(([k, v]) => [k, v.message]),
      ),
    })
  }

  // Duplicate key — in practice always the property slug
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? { value: 1 })[0]
    return res.status(409).json({
      error: `That ${field} is already taken.`,
      fields: { [field]: 'Already in use.' },
    })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'That id is not valid.' })
  }

  console.error('[error]', err)
  const status = err.status || 500
  return res.status(status).json({
    error: status === 500 ? 'Something went wrong on our side.' : err.message,
  })
}
