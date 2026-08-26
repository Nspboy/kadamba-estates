import { KINDS, SORTS } from '../site.config.js'

const inputClass =
  'w-full border border-ink-line bg-ink-raised px-3 py-2.5 text-sm text-shell ' +
  'transition-colors duration-300 placeholder:text-shell-dim/60 hover:border-brass/40 ' +
  'focus:border-brass focus:outline-none'

/**
 * Filters live in the URL, so a filtered view is a shareable link and the back
 * button behaves. `value` is the parsed searchParams object; `onChange` patches it.
 */
export function PropertyFilters({ value, onChange, total }) {
  const set = (patch) => onChange({ ...value, ...patch, page: 1 })

  return (
    <div className="border-y border-ink-line bg-ink-raised/30">
      <div className="mx-auto max-w-7xl px-6 py-5 sm:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => set({ kind: '' })}
            className={`figures border px-3.5 py-1.5 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-300 ${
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
              className={`figures border px-3.5 py-1.5 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-300 ${
                value.kind === kind.value
                  ? 'border-brass text-brass'
                  : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell'
              }`}
            >
              {kind.label}
            </button>
          ))}

          <p className="figures ml-auto text-xs text-shell-dim">
            {total} {total === 1 ? 'listing' : 'listings'}
          </p>
        </div>

        <div className="mt-4 grid gap-3 border-t border-ink-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="eyebrow mb-1.5 block">Search</span>
            <input
              type="search"
              value={value.q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Malpe, courtyard, laterite…"
              className={inputClass}
            />
          </label>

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
      </div>
    </div>
  )
}
