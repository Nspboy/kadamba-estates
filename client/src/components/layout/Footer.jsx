import { Link } from 'react-router-dom'
import { site } from '../../site.config.js'

export function Footer() {
  return (
    <footer className="border-t border-ink-line px-6 pt-20 pb-10 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="figures text-sm tracking-[0.34em] text-shell">{site.wordmark}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-shell-dim">{site.blurb}</p>
          </div>

          <div>
            <p className="eyebrow">The desk</p>
            <ul className="mt-4 space-y-2 text-sm text-shell-dim">
              <li>
                <a href={`mailto:${site.contact.email}`} className="link-wipe hover:text-shell">
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={site.contact.phoneHref} className="link-wipe figures hover:text-shell">
                  {site.contact.phone}
                </a>
              </li>
              <li className="pt-2 text-xs">{site.contact.hours}</li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">Office</p>
            <address className="mt-4 space-y-1 text-sm text-shell-dim not-italic">
              {site.contact.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ink-line pt-6">
          <p className="figures text-[0.6875rem] tracking-[0.14em] text-shell-dim/70 uppercase">
            {site.licence}
          </p>
          <div className="figures flex items-center gap-6 text-[0.6875rem] tracking-[0.14em] text-shell-dim/70 uppercase">
            <span>Est. {site.founded}</span>
            <Link to="/admin" className="link-wipe hover:text-shell">
              Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
