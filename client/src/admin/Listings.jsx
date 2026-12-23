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
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-3xl">Listings</h1>
          <p className="figures mt-1.5 text-xs text-shell-dim">
            {items.length} on the book, north to south
          </p>
        </div>
        <Link
          to="/admin/listings/new"
          className="figures inline-flex min-h-[44px] w-full items-center justify-center border border-brass px-4 py-2.5 text-[0.6875rem] tracking-[0.2em] text-brass uppercase transition-colors duration-500 hover:bg-brass hover:text-ink sm:w-auto sm:min-h-0"
        >
          Add a listing
        </Link>
      </header>

      {notice && (
        <p role="alert" className="mb-6 text-sm text-brass-lit">
          {notice}
        </p>
      )}

      {/* Card list for small screens — avoids side-scrolling a wide table. */}
      <ul className="space-y-3 md:hidden">
        {items.map((property) => (
          <li key={property._id} className="border border-ink-line bg-ink-raised p-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="eyebrow text-[0.625rem]">{property.place.town}</span>
              <span className="figures text-[0.625rem] tracking-[0.16em] text-shell-dim uppercase">
                {STATUS_COPY[property.status]}
              </span>
            </div>

            <Link
              to={`/properties/${property.slug}`}
              className="mt-2 block font-display text-2xl leading-tight text-shell active:text-brass"
            >
              {property.title}
            </Link>

            <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="figures text-base text-brass">{formatPrice(property.price)}</span>
              <span className="text-xs text-shell-dim capitalize">{propertyLabel(property)}</span>
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-ink-line pt-3">
              <Link
                to={`/admin/listings/${property._id}`}
                className="figures flex min-h-[40px] flex-1 items-center justify-center border border-ink-line px-3 text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase active:border-brass active:text-brass"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => remove(property)}
                disabled={busy === property._id}
                className="figures flex min-h-[40px] flex-1 items-center justify-center border border-ink-line px-3 text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase active:border-brass-lit active:text-brass-lit disabled:opacity-40"
              >
                {busy === property._id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto border border-ink-line md:block">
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
