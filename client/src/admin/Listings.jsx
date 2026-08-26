import { useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { formatPrice, propertyLabel, STATUS_COPY } from '../lib/format.js'
import { ErrorState, Loading } from '../components/States.jsx'

export function Listings() {
  const { data, error, loading, setData } = useApi(
    (signal) => api.listProperties({ limit: 48, sort: 'coast' }, signal),
    [],
  )
  const [busy, setBusy] = useState(null)
  const [notice, setNotice] = useState('')

  if (loading) return <Loading label="Loading listings" />
  if (error) return <ErrorState error={error} onRetry={() => window.location.reload()} />

  const items = data?.items ?? []

  async function remove(property) {
    // Deleting a listing is not undoable, so confirm with the title in the prompt.
    const ok = window.confirm(
      `Delete “${property.title}”? This cannot be undone. Enquiries already attached to it are kept.`,
    )
    if (!ok) return

    setBusy(property._id)
    setNotice('')
    try {
      await api.deleteProperty(property._id)
      setData((current) => ({
        ...current,
        items: current.items.filter((p) => p._id !== property._id),
        total: current.total - 1,
      }))
    } catch (err) {
      setNotice(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Listings</h1>
          <p className="figures mt-1.5 text-xs text-shell-dim">
            {items.length} on the book, north to south
          </p>
        </div>
        <Link
          to="/admin/listings/new"
          className="figures border border-brass px-4 py-2.5 text-[0.6875rem] tracking-[0.2em] text-brass uppercase transition-colors duration-500 hover:bg-brass hover:text-ink"
        >
          Add a listing
        </Link>
      </header>

      {notice && (
        <p role="alert" className="mb-6 text-sm text-brass-lit">
          {notice}
        </p>
      )}

      <div className="overflow-x-auto border border-ink-line">
        <table className="w-full min-w-3xl text-left text-sm">
          <thead>
            <tr className="border-b border-ink-line">
              {['Town', 'Listing', 'Type', 'Asking', 'Status', ''].map((head) => (
                <th
                  key={head}
                  className="figures px-4 py-3 text-[0.625rem] font-normal tracking-[0.2em] text-verdigris uppercase"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((property) => (
              <tr key={property._id} className="border-b border-ink-line/60 last:border-0">
                <td className="figures px-4 py-3.5 text-xs whitespace-nowrap text-shell-dim">
                  {property.place.town}
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    to={`/properties/${property.slug}`}
                    className="link-wipe text-shell hover:text-brass"
                  >
                    {property.title}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-xs text-shell-dim capitalize">
                  {propertyLabel(property)}
                </td>
                <td className="figures px-4 py-3.5 whitespace-nowrap text-brass">
                  {formatPrice(property.price)}
                </td>
                <td className="figures px-4 py-3.5 text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase">
                  {STATUS_COPY[property.status]}
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap">
                  <Link
                    to={`/admin/listings/${property._id}`}
                    className="figures text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase hover:text-brass"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(property)}
                    disabled={busy === property._id}
                    className="figures ml-4 text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase hover:text-brass-lit disabled:opacity-40"
                  >
                    {busy === property._id ? 'Deleting…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
