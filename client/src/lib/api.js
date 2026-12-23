const BASE = '/api'

/** Thrown for any non-2xx response. `fields` carries per-field messages from zod. */
export class ApiError extends Error {
  constructor(message, { status, fields } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields ?? null
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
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
    throw new ApiError(data.error ?? `Request failed (${res.status})`, {
      status: res.status,
      fields: data.fields,
    })
  }

  // On static hosts without an API proxy, SPA rewrites return index.html (200 OK).
  if (!isJson) {
    throw new ApiError(
      'Cannot reach the server. The /api backend is not connected for this deployment.',
      { status: res.status },
    )
  }

  return res.json()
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
    request(`/properties${query(params)}`, { signal }),
  featuredProperties: (signal) => request('/properties/featured', { signal }),
  stats: (signal) => request('/properties/stats', { signal }),
  property: (slug, signal) => request(`/properties/${slug}`, { signal }),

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
