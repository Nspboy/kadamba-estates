import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import { api } from '../lib/api.js'
import { useApi } from '../lib/useApi.js'
import { PropertyCard } from '../components/PropertyCard.jsx'
import { PropertyFilters } from '../components/PropertyFilters.jsx'
import { Reveal } from '../components/motion/Reveal.jsx'
import { SplitLine } from '../components/motion/SplitLine.jsx'
import { EmptyState, ErrorState, Loading } from '../components/States.jsx'

const DEFAULTS = { kind: '', q: '', beds: '', maxPrice: '', sort: 'coast', page: 1 }

export function Properties() {
  const [params, setParams] = useSearchParams()

  // Filters live in the URL: a filtered view is a shareable link, and back works.
  const filters = useMemo(
    () => ({
      kind: params.get('kind') ?? '',
      q: params.get('q') ?? '',
      beds: params.get('beds') ?? '',
      maxPrice: params.get('maxPrice') ?? '',
      sort: params.get('sort') ?? 'coast',
      page: Number(params.get('page') ?? 1),
    }),
    [params],
  )

  const key = JSON.stringify(filters)
  const { data, error, loading } = useApi(
    (signal) => api.listProperties({ ...filters, limit: 9 }, signal),
    [key],
  )

  function apply(next) {
    const search = new URLSearchParams()
    for (const [k, v] of Object.entries(next)) {
      if (v !== '' && v != null && !(k === 'page' && Number(v) === 1) && !(k === 'sort' && v === 'coast')) {
        search.set(k, String(v))
      }
    }
    setParams(search)
  }

  const items = data?.items ?? []

  return (
    <>
      <header className="px-5 pt-28 pb-10 sm:px-10 sm:pt-36 sm:pb-14 lg:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">Everything we hold</p>
          <h1 className="mt-4 max-w-3xl text-[clamp(2.55rem,11vw,3.5rem)] sm:mt-5 sm:text-6xl lg:text-7xl">
            <SplitLine i={0}>The whole</SplitLine>
            <SplitLine i={1}>
              <span className="font-display italic text-brass">book</span>
            </SplitLine>
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-shell-dim sm:mt-6">
            Sold listings stay up as price references. Filters are in the address bar, so you can
            send someone exactly what you are looking at.
          </p>
        </div>
      </header>

      <PropertyFilters value={filters} onChange={apply} total={data?.total ?? 0} />

      <section className="px-5 py-10 sm:px-10 sm:py-16">
        <div className="mx-auto max-w-7xl">
          {loading && <Loading label="Filtering" />}
          {error && <ErrorState error={error} onRetry={() => apply(filters)} />}

          {!loading && !error && (
            <>
              <div className="grid gap-5 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
                {items.length === 0 ? (
                  <EmptyState onClear={() => apply(DEFAULTS)} />
                ) : (
                  items.map((property, i) => (
                    <Reveal key={property._id} i={i % 3}>
                      <PropertyCard property={property} priority={i < 3} />
                    </Reveal>
                  ))
                )}
              </div>

              {data?.pages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-12 flex items-center justify-center gap-2 border-t border-ink-line pt-8 sm:mt-14 sm:pt-10"
                >
                  {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => apply({ ...filters, page: n })}
                      aria-current={n === filters.page ? 'page' : undefined}
                      className={`figures h-11 w-11 border text-xs transition-colors duration-300 sm:h-9 sm:w-9 ${
                        n === filters.page
                          ? 'border-brass text-brass'
                          : 'border-ink-line text-shell-dim hover:border-brass/40 hover:text-shell'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
