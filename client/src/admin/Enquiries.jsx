import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { formatDateTime } from '../lib/format.js'
import { INTENTS } from '../site.config.js'
import { EASE_COAST } from '../lib/motion.js'
import { ErrorState, Loading } from '../components/States.jsx'

const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
]

const INTENT_LABEL = Object.fromEntries(INTENTS.map((i) => [i.value, i.label]))

export function Enquiries() {
  const { data, error, loading, setData } = useApi((signal) => api.listEnquiries(signal), [])
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(null)
  const [notice, setNotice] = useState('')

  if (loading) return <Loading label="Opening the inbox" />
  if (error) return <ErrorState error={error} onRetry={() => window.location.reload()} />

  const items = data?.items ?? []
  const counts = data?.counts ?? { new: 0, contacted: 0, closed: 0 }
  const shown = filter === 'all' ? items : items.filter((e) => e.status === filter)

  /** Patches one enquiry in place — the list order never changes under the reader. */
  async function setStatus(enquiry, status) {
    setBusy(enquiry._id)
    setNotice('')
    try {
      const { enquiry: updated } = await api.updateEnquiry(enquiry._id, { status })
      setData((current) => ({
        ...current,
        items: current.items.map((e) => (e._id === updated._id ? updated : e)),
        counts: {
          ...current.counts,
          [enquiry.status]: Math.max(0, (current.counts?.[enquiry.status] ?? 0) - 1),
          [status]: (current.counts?.[status] ?? 0) + 1,
        },
      }))
    } catch (err) {
      setNotice(err.message)
    } finally {
      setBusy(null)
    }
  }

  async function remove(enquiry) {
    const ok = window.confirm(`Delete the enquiry from ${enquiry.name}? This cannot be undone.`)
    if (!ok) return

    setBusy(enquiry._id)
    setNotice('')
    try {
      await api.deleteEnquiry(enquiry._id)
      setData((current) => ({
        ...current,
        items: current.items.filter((e) => e._id !== enquiry._id),
        counts: {
          ...current.counts,
          [enquiry.status]: Math.max(0, (current.counts?.[enquiry.status] ?? 0) - 1),
        },
      }))
    } catch (err) {
      setNotice(err.message)
    } finally {
      setBusy(null)
    }
  }

  const tabs = [
    { value: 'all', label: 'Everything', count: items.length },
    ...STATUSES.map((s) => ({ ...s, count: counts[s.value] ?? 0 })),
  ]

  return (
    <>
      <header className="mb-6 sm:mb-8">
        <h1 className="text-3xl">Enquiries</h1>
        <p className="figures mt-1.5 text-xs text-shell-dim">
          {counts.new} waiting on a reply · newest first
        </p>
      </header>

      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mb-8 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {tabs.map((tab) => {
          const active = filter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              aria-pressed={active}
              className={`figures min-h-[40px] shrink-0 border px-3.5 py-2 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-300 sm:min-h-0 ${
                active
                  ? 'border-brass text-brass'
                  : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell'
              }`}
            >
              {tab.label}
              <span className="ml-2 text-shell-dim/60">{tab.count}</span>
            </button>
          )
        })}
      </div>

      {notice && (
        <p role="alert" className="mb-6 text-sm text-brass-lit">
          {notice}
        </p>
      )}

      {shown.length === 0 ? (
        <p className="border border-dashed border-ink-line px-6 py-16 text-center text-sm text-shell-dim">
          Nothing here yet. Enquiries from the public form land in this inbox.
        </p>
      ) : (
        <ul className="space-y-4">
          <AnimatePresence initial={false}>
            {shown.map((enquiry) => (
              <motion.li
                key={enquiry._id}
                layout
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.4, ease: EASE_COAST }}
                className="overflow-hidden border border-ink-line bg-ink-raised"
              >
                <article className="p-4 sm:p-6">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="text-xl text-shell">{enquiry.name}</h2>
                    <span className="figures text-[0.6875rem] tracking-[0.18em] text-verdigris uppercase">
                      {INTENT_LABEL[enquiry.intent] ?? enquiry.intent}
                    </span>
                    <span className="figures w-full text-[0.6875rem] text-shell-dim sm:ml-auto sm:w-auto">
                      {formatDateTime(enquiry.createdAt)}
                    </span>
                  </div>

                  <div className="figures mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
                    <a
                      href={`mailto:${enquiry.email}`}
                      className="link-wipe break-all text-shell-dim hover:text-brass"
                    >
                      {enquiry.email}
                    </a>
                    {enquiry.phone && (
                      <a
                        href={`tel:${enquiry.phone.replace(/\s+/g, '')}`}
                        className="link-wipe text-shell-dim hover:text-brass"
                      >
                        {enquiry.phone}
                      </a>
                    )}
                    {enquiry.property ? (
                      <Link
                        to={`/properties/${enquiry.property.slug}`}
                        className="link-wipe text-brass"
                      >
                        {enquiry.property.title}
                      </Link>
                    ) : (
                      <span className="text-shell-dim/60">No listing attached</span>
                    )}
                  </div>

                  {enquiry.message && (
                    <p className="mt-4 max-w-2xl border-l border-ink-line pl-4 text-sm leading-relaxed text-shell-dim">
                      {enquiry.message}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink-line pt-4">
                    {STATUSES.map((status) => {
                      const current = enquiry.status === status.value
                      return (
                        <button
                          key={status.value}
                          type="button"
                          onClick={() => !current && setStatus(enquiry, status.value)}
                          disabled={busy === enquiry._id || current}
                          aria-pressed={current}
                          className={`figures min-h-[38px] border px-3 py-2 text-[0.625rem] tracking-[0.18em] uppercase transition-colors duration-300 sm:min-h-0 sm:py-1.5 ${
                            current
                              ? 'border-brass text-brass'
                              : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell disabled:opacity-40'
                          }`}
                        >
                          {status.label}
                        </button>
                      )
                    })}

                    <button
                      type="button"
                      onClick={() => remove(enquiry)}
                      disabled={busy === enquiry._id}
                      className="figures ml-auto min-h-[38px] px-1 text-[0.625rem] tracking-[0.18em] text-shell-dim uppercase hover:text-brass-lit disabled:opacity-40 sm:min-h-0"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  )
}
