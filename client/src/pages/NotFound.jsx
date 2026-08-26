import { Link } from 'react-router-dom'
import { SplitLine } from '../components/motion/SplitLine.jsx'

export function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col justify-center px-6 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <p className="eyebrow">404</p>
        <h1 className="mt-5 max-w-2xl text-5xl sm:text-7xl">
          <SplitLine i={0}>No house at</SplitLine>
          <SplitLine i={1}>
            this <span className="font-display italic text-brass">address</span>
          </SplitLine>
        </h1>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-shell-dim">
          The listing may have sold and been taken down, or the link may have lost a character on
          the way here.
        </p>
        <Link
          to="/properties"
          className="link-wipe figures mt-9 inline-block text-xs tracking-[0.2em] text-brass uppercase"
        >
          Back to the nine
        </Link>
      </div>
    </section>
  )
}
