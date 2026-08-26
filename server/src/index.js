import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'

import { connectDb } from './db.js'
import { propertiesRouter } from './routes/properties.js'
import { enquiriesRouter } from './routes/enquiries.js'
import { authRouter } from './routes/auth.js'
import { errorHandler, notFound } from './middleware/error.js'

const app = express()
// API_PORT wins over PORT: `--env-file` never overrides an inherited variable, and
// some launchers export PORT for the *client* dev server. This keeps the two apart.
const PORT = Number(process.env.API_PORT ?? process.env.PORT ?? 5000)

app.set('trust proxy', 1)
// crossOriginResourcePolicy off so remote listing photos load in dev.
app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'kadamba-api', uptime: process.uptime() })
})

app.use('/api/properties', propertiesRouter)
app.use('/api/enquiries', enquiriesRouter)
app.use('/api/auth', authRouter)

// Express 5 throws on app.use('*') — path-to-regexp v8 dropped the bare wildcard.
app.use(notFound)
app.use(errorHandler)

try {
  await connectDb(process.env.MONGODB_URI)
  app.listen(PORT, () => console.log(`[api] listening on http://localhost:${PORT}`))
} catch (err) {
  console.error('[api] could not start — is mongod running?')
  console.error(err.message)
  process.exit(1)
}
