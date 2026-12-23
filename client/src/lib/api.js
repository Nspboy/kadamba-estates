import {
  getFeaturedProperties,
  getProperty,
  getStats,
  listProperties as listCatalogProperties,
} from '../data/catalog.js'

const API_ORIGIN = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const BASE = `${API_ORIGIN}/api`

// Once a production static host proves it has no JSON /api backend, stop sending
// redundant requests that would log 404s or return index.html.
let backendUnavailable = false

/** Thrown for any non-2xx response. `fields` carries per-field messages from zod. */
export class ApiError extends Error {
  constructor(message, { status, fields, noBackend = false } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields ?? null
    this.noBackend = noBackend
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  if (backendUnavailable && import.meta.env.PROD) {
    throw new ApiError(
      'The backend API is not connected for this deployment. Please call, email, or WhatsApp the desk directly.',
      { noBackend: true },
    )
  }

  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      // Sends the httpOnly session cookie on admin calls.
      credentials: 'include',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Cannot reach the server. Is the API running on port 5000?')
  }

  const contentType = res.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')

  if (!res.ok) {
    const data = isJson ? await res.json().catch(() => ({})) : {}
    // Non-JSON 404 in production indicates a static host with no API server mounted.
    const noBackend = import.meta.env.PROD && !isJson && res.status === 404
    if (noBackend) backendUnavailable = true
    throw new ApiError(
      noBackend
        ? 'The backend API is not connected for this deployment. Please call, email, or WhatsApp the desk directly.'
        : (data.error ?? `Request failed (${res.status})`),
      { status: res.status, fields: data.fields, noBackend },
    )
  }

  // On static hosts without an API proxy, SPA rewrites return index.html (200 OK).
  if (!isJson) {
    if (import.meta.env.PROD) backendUnavailable = true
    throw new ApiError(
      'Cannot reach the server. The /api backend is not connected for this deployment.',
      { status: res.status, noBackend: import.meta.env.PROD },
    )
  }

  return res.json()
}

/**
 * Falls back to the bundled read-only catalog only in production builds when no
 * JSON /api backend exists. Local dev errors and real API responses pass through.
 */
async function withCatalogFallback(run, fallback) {
  if (backendUnavailable && import.meta.env.PROD) return fallback()
  try {
    return await run()
  } catch (err) {
    if (err?.noBackend && import.meta.env.PROD) return fallback()
    throw err
  }
}

/** Drops empty strings and nullish values so they don't become `?kind=` in the URL. */
function query(params = {}) {
  const search = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v != null) search.set(k, String(v))
  }
  const s = search.toString()
  return s ? `?${s}` : ''
}

export const api = {
  listProperties: (params, signal) =>
    withCatalogFallback(
      () => request(`/properties${query(params)}`, { signal }),
      () => listCatalogProperties(params),
    ),
  featuredProperties: (signal) =>
    withCatalogFallback(
      () => request('/properties/featured', { signal }),
      () => getFeaturedProperties(),
    ),
  stats: (signal) =>
    withCatalogFallback(
      () => request('/properties/stats', { signal }),
      () => getStats(),
    ),
  property: (slug, signal) =>
    withCatalogFallback(
      () => request(`/properties/${slug}`, { signal }),
      () => {
        const result = getProperty(slug)
        if (!result) throw new ApiError('No listing at that address.', { status: 404 })
        return result
      },
    ),

  createProperty: (body) => request('/properties', { method: 'POST', body }),
  updateProperty: (id, body) => request(`/properties/${id}`, { method: 'PATCH', body }),
  deleteProperty: (id) => request(`/properties/${id}`, { method: 'DELETE' }),

  createEnquiry: (body) => request('/enquiries', { method: 'POST', body }),
  listEnquiries: (signal) => request('/enquiries', { signal }),
  updateEnquiry: (id, body) => request(`/enquiries/${id}`, { method: 'PATCH', body }),
  deleteEnquiry: (id) => request(`/enquiries/${id}`, { method: 'DELETE' }),

  login: (body) => request('/auth/login', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: (signal) => request('/auth/me', { signal }),
}
