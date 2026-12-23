import { useState } from 'react'
import { KINDS, SORTS } from '../site.config.js'

const inputClass =
  'min-h-[44px] w-full border border-ink-line bg-ink-raised px-3 py-2.5 text-base text-shell sm:text-sm ' +
  'transition-colors duration-300 placeholder:text-shell-dim/60 hover:border-brass/40 ' +
  'focus:border-brass focus:outline-none'

/**
 * Filters live in the URL, so a filtered view is a shareable link and the back
 * button behaves. `value` is the parsed searchParams object; `onChange` patches it.
 */
export function PropertyFilters({ value, onChange, total }) {
  const activeSecondary = [
    value.beds,
    value.maxPrice,
    value.sort && value.sort !== 'coast' ? value.sort : '',
  ].filter(Boolean).length

  const [expanded, setExpanded] = useState(activeSecondary > 0)
  const set = (patch) => onChange({ ...value, ...patch, page: 1 })
  const hasAny = Boolean(value.kind || value.q || activeSecondary > 0)

  return (
    <div className="border-y border-ink-line bg-ink-raised/30">
      <div className="mx-auto max-w-7xl px-5 py-4 sm:px-10 sm:py-5">
        <div className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          <button
            type="button"
            onClick={() => set({ kind: '' })}
            className={`figures min-h-[38px] shrink-0 border px-3.5 py-2 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-300 sm:min-h-0 sm:py-1.5 ${
              !value.kind
                ? 'border-brass text-brass'
                : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell'
            }`}
          >
            All
          </button>

          {KINDS.map((kind) => (
            <button
              key={kind.value}
              type="button"
              onClick={() => set({ kind: kind.value })}
              className={`figures min-h-[38px] shrink-0 border px-3.5 py-2 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-300 sm:min-h-0 sm:py-1.5 ${
                value.kind === kind.value
                  ? 'border-brass text-brass'
                  : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell'
              }`}
            >
              {kind.label}
            </button>
          ))}

          <p className="figures ml-auto hidden shrink-0 text-xs text-shell-dim sm:block">
            {total} {total === 1 ? 'listing' : 'listings'}
          </p>
        </div>

        <div className="mt-3.5 grid gap-3 border-t border-ink-line pt-3.5 sm:mt-4 sm:grid-cols-2 sm:pt-4 lg:grid-cols-4">
          <div className="flex items-end gap-2.5 sm:contents">
            <label className="block min-w-0 flex-1">
              <span className="eyebrow mb-1.5 block">Search</span>
              <input
                type="search"
                value={value.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Malpe, courtyard, laterite…"
                className={inputClass}
              />
            </label>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className={`figures flex h-[44px] shrink-0 items-center gap-1.5 border px-3.5 text-[0.6875rem] tracking-[0.16em] uppercase transition-colors duration-300 sm:hidden ${
                expanded || activeSecondary > 0
                  ? 'border-brass text-brass'
                  : 'border-ink-line text-shell-dim'
              }`}
            >
              <span>Filter</span>
              {activeSecondary > 0 && <span className="text-brass-lit">({activeSecondary})</span>}
            </button>
          </div>

          <div
            className={
              expanded ? 'grid grid-cols-1 gap-3 sm:contents' : 'hidden sm:contents'
            }
          >
            <label className="block">
              <span className="eyebrow mb-1.5 block">Bedrooms, at least</span>
              <select
                value={value.beds}
                onChange={(e) => set({ beds: e.target.value })}
                className={inputClass}
              >
                <option value="">Any</option>
                {[2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}+
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="eyebrow mb-1.5 block">Up to</span>
              <select
                value={value.maxPrice}
                onChange={(e) => set({ maxPrice: e.target.value })}
                className={inputClass}
              >
                <option value="">No limit</option>
                <option value="20000000">₹2 Cr</option>
                <option value="40000000">₹4 Cr</option>
                <option value="65000000">₹6.5 Cr</option>
                <option value="100000000">₹10 Cr</option>
              </select>
            </label>

            <label className="block">
              <span className="eyebrow mb-1.5 block">Order</span>
              <select
                value={value.sort}
                onChange={(e) => set({ sort: e.target.value })}
                className={inputClass}
              >
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between pt-0.5 sm:hidden">
            <p className="figures text-xs text-shell-dim">
              {total} {total === 1 ? 'listing' : 'listings'}
            </p>
            {hasAny && (
              <button
                type="button"
                onClick={() =>
                  onChange({ kind: '', q: '', beds: '', maxPrice: '', sort: 'coast', page: 1 })
                }
                className="figures py-1 text-[0.6875rem] tracking-[0.16em] text-brass uppercase"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
