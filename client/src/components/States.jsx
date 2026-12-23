import { site } from '../site.config.js'

/** Shown while a page's first request is in flight. Deliberately quiet. */
export function Loading({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 sm:px-6">
      <p className="eyebrow animate-pulse">{label}</p>
    </div>
  )
}

/** Shown when a request fails — says what happened and what to do about it. */
export function ErrorState({ error, onRetry }) {
  const unreachable = /cannot reach the server/i.test(error?.message ?? '')

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center sm:px-6">
      <p className="eyebrow">Not loaded</p>
      <h2 className="mt-3 max-w-lg text-3xl sm:text-4xl">
        {unreachable ? 'The API is not answering' : 'That did not load'}
      </h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-shell-dim">
        {unreachable
          ? 'Start the server with npm run dev at the project root, and check that mongod is running on port 27017.'
          : error?.message}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="figures min-h-[44px] border border-brass px-5 py-2.5 text-xs tracking-[0.2em] text-brass uppercase transition-colors duration-500 hover:bg-brass hover:text-ink"
          >
            Try again
          </button>
        )}
        <a
          href={site.contact.phoneHref}
          className="link-wipe figures py-2 text-xs tracking-[0.2em] text-shell-dim uppercase"
        >
          Call the desk instead
        </a>
      </div>
    </div>
  )
}

/** Shown when filters match nothing — an invitation, not a dead end. */
export function EmptyState({ onClear }) {
  return (
    <div className="col-span-full border border-dashed border-ink-line px-5 py-14 text-center sm:px-6 sm:py-20">
      <p className="eyebrow">Nothing matches</p>
      <h3 className="mt-3 text-3xl">No house on this stretch fits that</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-shell-dim">
        We hold nine listings at a time, so filters bite quickly. Widen one, or tell us what you
        are looking for and we will call when it comes up.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="link-wipe figures mt-6 py-2 text-xs tracking-[0.2em] text-brass uppercase"
      >
        Clear the filters
      </button>
    </div>
  )
}
